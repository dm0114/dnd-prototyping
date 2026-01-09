// TODO: drag and drop 핸들러를 한 컴포넌트에 모두 모아놓았을때 체크해보기
/**
 * DnD Core - 순수 함수 (상태 없음)
 *
 * Hook과 MobX Model에서 공유하는 핵심 로직
 */

import type { DragType, DropEventOf, DropSource } from './types'

/**
 * 크로스 윈도우 소스 마킹/감지
 */
export function markSourceWindow() {
  ;(window as any).__dndSourceWindow = window
}

export function clearSourceWindow() {
  ;(window as any).__dndSourceWindow = null
}

export function detectDropSource(): DropSource {
  const sourceWindow = (window as any).__dndSourceWindow
  return sourceWindow === window ? 'same-window' : 'cross-window'
}

/**
 * Drag Source props 생성
 *
 * @param type - 드래그 타입 (MIME type)
 * @param getData - 드래그 시작 시 데이터를 반환하는 함수
 * @param options - 옵션 및 콜백
 */
export function createDragSource<T extends DragType>(
  type: T,
  getData: () => DropEventOf<T>['data'], // TODO: transfer setup 느낌
  options?: {
    disabled?: boolean
    onStart?: () => void
    onEnd?: () => void
  }
) {
  const disabled = options?.disabled ?? false

  return {
    draggable: !disabled,
    onDragStart: (e: React.DragEvent) => {
      if (disabled) return
      e.dataTransfer.setData(type, JSON.stringify(getData()))
      e.dataTransfer.effectAllowed = 'copyMove'
      markSourceWindow()
      options?.onStart?.()
    },
    onDragEnd: () => {
      if (disabled) return
      clearSourceWindow()
      options?.onEnd?.()
    },
  }
}


/**
 * ag-grid 등 외부 라이브러리용 헬퍼
 *
 * @example
 * // ag-grid onRowDragStart
 * onRowDragStart: (e) => {
 *   setDragData(e.event.dataTransfer, DragTypes.EMAIL, { emails: selectedEmails })
 * }
 */
export function setDragData<T extends DragType>(
  dataTransfer: DataTransfer,
  type: T,
  data: DropEventOf<T>['data']
) {
  dataTransfer.effectAllowed = 'copyMove'
  dataTransfer.setData(type, JSON.stringify(data))
  markSourceWindow()
}

/**
 * Drop Target props 생성
 *
 * @param accept - 허용할 드래그 타입 배열
 * @param options - 옵션 및 콜백
 */
export function createDropTarget<T extends DragType>(
  accept: T[],
  options: {
    disabled?: boolean
    onEnter?: (activeType: T) => void
    onLeave?: () => void
    onDrop: (event: DropEventOf<T>, source: DropSource) => void
  }
) {
  const disabled = options.disabled ?? false
  let dragCount = 0

  const findActiveType = (dataTransfer: DataTransfer): T | null => {
    for (const type of accept) {
      if (dataTransfer.types.includes(type)) {
        return type
      }
    }
    return null
  }

  return {
    onDragOver: (e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
    },
    onDragEnter: (e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      dragCount++
      if (dragCount === 1) {
        const activeType = findActiveType(e.dataTransfer)
        if (activeType) {
          options.onEnter?.(activeType)
        }
      }
    },
    onDragLeave: (e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      dragCount--
      if (dragCount === 0) {
        options.onLeave?.()
      }
    },
    onDrop: (e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      dragCount = 0
      options.onLeave?.()

      for (const type of accept) {
        const rawData = e.dataTransfer.getData(type)
        if (rawData) {
          const source = detectDropSource()
          options.onDrop(
            {
              type,
              data: JSON.parse(rawData),
            } as DropEventOf<T>,
            source
          )
          return
        }
      }
    },
  }
}

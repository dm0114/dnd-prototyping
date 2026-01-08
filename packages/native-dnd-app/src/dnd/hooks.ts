import { useState, useCallback, useRef, useEffect } from 'react'
import { DndType, DndData, DropSource } from './registry'

// ═══════════════════════════════════════════════════════════════
// useDraggable - Drag Source Hook
// ═══════════════════════════════════════════════════════════════
interface UseDraggableConfig<T extends DndType> {
  type: T
  data: DndData<T>
  disabled?: boolean
}

interface UseDraggableReturn {
  isDragging: boolean
  dragHandlers: {
    draggable: boolean
    onDragStart: (e: React.DragEvent) => void
    onDragEnd: (e: React.DragEvent) => void
  }
}

export function useDraggable<T extends DndType>(
  config: UseDraggableConfig<T>
): UseDraggableReturn {
  const { type, data, disabled = false } = config
  const [isDragging, setIsDragging] = useState(false)

  const onDragStart = useCallback(
    (e: React.DragEvent) => {
      if (disabled) return

      e.dataTransfer.effectAllowed = 'copyMove'
      e.dataTransfer.setData(type, JSON.stringify(data))

      // 크로스 윈도우 소스 추적용
      ;(window as any).__dndSourceWindow = window

      setIsDragging(true)
    },
    [type, data, disabled]
  )

  const onDragEnd = useCallback(() => {
    setIsDragging(false)
    ;(window as any).__dndSourceWindow = null
  }, [])

  return {
    isDragging,
    dragHandlers: {
      draggable: !disabled,
      onDragStart,
      onDragEnd,
    },
  }
}

// ═══════════════════════════════════════════════════════════════
// useDroppable - Drop Target Hook
// ═══════════════════════════════════════════════════════════════
interface UseDroppableConfig<T extends DndType> {
  accepts: T[]
  onDrop: (type: T, data: DndData<T>, source: DropSource) => void
  disabled?: boolean
}

interface UseDroppableReturn<T extends DndType> {
  isOver: boolean
  activeType: T | null
  dropHandlers: {
    onDragEnter: (e: React.DragEvent) => void
    onDragOver: (e: React.DragEvent) => void
    onDragLeave: (e: React.DragEvent) => void
    onDrop: (e: React.DragEvent) => void
  }
}

export function useDroppable<T extends DndType>(
  config: UseDroppableConfig<T>
): UseDroppableReturn<T> {
  const { accepts, onDrop, disabled = false } = config
  const [isOver, setIsOver] = useState(false)
  const [activeType, setActiveType] = useState<T | null>(null)
  const dropCountRef = useRef(0)

  const handleDragEnter = useCallback(
    (e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      dropCountRef.current++

      // 어떤 타입이 들어왔는지 확인
      for (const type of accepts) {
        if (e.dataTransfer.types.includes(type)) {
          setActiveType(type)
          setIsOver(true)
          break
        }
      }
    },
    [accepts, disabled]
  )

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    },
    [disabled]
  )

  const handleDragLeave = useCallback(
    (e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      dropCountRef.current--

      if (dropCountRef.current === 0) {
        setIsOver(false)
        setActiveType(null)
      }
    },
    [disabled]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      dropCountRef.current = 0
      setIsOver(false)
      setActiveType(null)

      // 허용된 타입 중 데이터 찾기
      for (const type of accepts) {
        const rawData = e.dataTransfer.getData(type)
        if (rawData) {
          try {
            const data = JSON.parse(rawData) as DndData<T>

            // 크로스 윈도우 여부 확인
            const sourceWindow = (window as any).__dndSourceWindow
            const source: DropSource =
              sourceWindow === window ? 'same-window' : 'cross-window'

            onDrop(type as T, data, source)
          } catch (err) {
            console.error('[useDroppable] Failed to parse drop data:', err)
          }
          break
        }
      }
    },
    [accepts, onDrop, disabled]
  )

  return {
    isOver,
    activeType,
    dropHandlers: {
      onDragEnter: handleDragEnter,
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop,
    },
  }
}

// ═══════════════════════════════════════════════════════════════
// setDragData - ag-grid 등 외부 라이브러리용 헬퍼
// ═══════════════════════════════════════════════════════════════
export function setDragData<T extends DndType>(
  dataTransfer: DataTransfer,
  type: T,
  data: DndData<T>
) {
  dataTransfer.effectAllowed = 'copyMove'
  dataTransfer.setData(type, JSON.stringify(data))
  ;(window as any).__dndSourceWindow = window
}

// ═══════════════════════════════════════════════════════════════
// useDndMonitor - 디버깅용 전역 모니터
// ═══════════════════════════════════════════════════════════════
interface DndMonitorOptions {
  onDragStart?: (types: readonly string[]) => void
  onDrop?: () => void
}

export function useDndMonitor(options: DndMonitorOptions = {}) {
  const { onDragStart, onDrop } = options

  useEffect(() => {
    const handleDragStart = (e: DragEvent) => {
      const types = e.dataTransfer?.types ?? []
      console.log('🟢 [DnD Monitor] Drag started:', types)
      onDragStart?.(types)
    }

    const handleDrop = () => {
      console.log('🔵 [DnD Monitor] Dropped')
      onDrop?.()
    }

    document.addEventListener('dragstart', handleDragStart)
    document.addEventListener('drop', handleDrop)

    return () => {
      document.removeEventListener('dragstart', handleDragStart)
      document.removeEventListener('drop', handleDrop)
    }
  }, [onDragStart, onDrop])
}

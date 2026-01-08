/**
 * DnD Hooks - React 컴포넌트용 Wrapper
 *
 * useState로 isDragging, isDragOver, activeType 관리
 */

import { useState, useMemo, useEffect } from 'react'
import { createDragSource, createDropTarget } from '../core'
import type { DragType, DropEventOf, DropSource } from '../types'

/**
 * Drag Source Hook
 *
 * @example
 * const { isDragging, props } = useDrag(DragTypes.FILE, () => ({
 *   file: { id: file.id, name: file.name, size: file.size, url: file.url }
 * }))
 *
 * return <div {...props}>📄 {file.name}</div>
 */
export function useDraggable<T extends DragType>(
  type: T,
  getData: () => DropEventOf<T>['data'],
  options?: { disabled?: boolean }
) {
  const [isDragging, setIsDragging] = useState(false)
  const disabled = options?.disabled ?? false

  const props = useMemo(
    () =>
      createDragSource(type, getData, {
        disabled,
        onStart: () => setIsDragging(true),
        onEnd: () => setIsDragging(false),
      }),
    [type, getData, disabled]
  )

  return { isDragging, props }
}

/**
 * Drop Target Hook
 *
 * @example
 * const { isDragOver, activeType, props } = useDrop([DragTypes.FILE, DragTypes.EMAIL], (event, source) => {
 *   if (event.type === DragTypes.FILE) {
 *     // event.data.file.name 자동 추론
 *   }
 * })
 *
 * // activeType으로 드래그 중인 타입에 따라 UI 변경
 * return <div {...props}>{activeType === DragTypes.EMAIL ? '📧' : '📁'} Drop here</div>
 */
export function useDroppable<T extends DragType>(
  accept: T[],
  onDrop: (event: DropEventOf<T>, source: DropSource) => void,
  options?: { disabled?: boolean }
) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [activeType, setActiveType] = useState<T | null>(null)
  const disabled = options?.disabled ?? false

  const props = useMemo(
    () =>
      createDropTarget(accept, {
        disabled,
        onEnter: (type) => {
          setIsDragOver(true)
          setActiveType(type)
        },
        onLeave: () => {
          setIsDragOver(false)
          setActiveType(null)
        },
        onDrop,
      }),
    [accept, onDrop, disabled]
  )

  return { isDragOver, activeType, props }
}

/**
 * DnD Monitor Hook - 디버깅용 전역 모니터
 *
 * @example
 * useDndMonitor({
 *   onDragStart: (types) => console.log('Dragging:', types),
 *   onDrop: () => console.log('Dropped!')
 * })
 */
export function useDndMonitor(options: {
  onDragStart?: (types: readonly string[]) => void
  onDrop?: () => void
} = {}) {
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

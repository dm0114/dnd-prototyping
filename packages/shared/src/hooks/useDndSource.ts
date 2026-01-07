import { useCallback, useRef } from 'react'
import type { DragData, DragItem, EmailDragItem, FileDragItem } from '../types'
import { DRAG_DATA_KEY } from '../types'

type UseDndSourceOptions =
  | {
      type: 'EMAIL'
      getItems: () => EmailDragItem[]
      onDragStart?: () => void
      onDragEnd?: () => void
    }
  | {
      type: 'FILE'
      getItems: () => FileDragItem[]
      onDragStart?: () => void
      onDragEnd?: () => void
    }

export function useDndSource(options: UseDndSourceOptions) {
  const ghostRef = useRef<HTMLElement | null>(null)

  const createGhostImage = useCallback((items: DragItem[]): HTMLElement => {
    const ghost = document.createElement('div')
    ghost.className = 'dnd-ghost'
    ghost.style.cssText = `
      position: absolute;
      left: -9999px;
      padding: 8px 12px;
      background: #1f2937;
      color: white;
      border-radius: 6px;
      font-size: 14px;
      white-space: nowrap;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      pointer-events: none;
    `
    ghost.textContent =
      items.length > 1 ? `${items.length}개 항목` : (items[0]?.name ?? 'Unknown')
    document.body.appendChild(ghost)
    return ghost
  }, [])

  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      const items = options.getItems()
      if (items.length === 0) {
        e.preventDefault()
        return
      }

      const dragData: DragData = {
        type: options.type,
        items,
      } as DragData

      e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(dragData))
      e.dataTransfer.effectAllowed = 'copy'

      ghostRef.current = createGhostImage(items)
      e.dataTransfer.setDragImage(ghostRef.current, 0, 0)

      options.onDragStart?.()
    },
    [options, createGhostImage]
  )

  const handleDragEnd = useCallback(() => {
    if (ghostRef.current) {
      document.body.removeChild(ghostRef.current)
      ghostRef.current = null
    }
    options.onDragEnd?.()
  }, [options])

  return {
    draggable: true,
    onDragStart: handleDragStart,
    onDragEnd: handleDragEnd,
  }
}

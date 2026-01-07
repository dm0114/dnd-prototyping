import { useRef, useState, useCallback, useEffect } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { DRAG_DATA_KEY } from '@dnd-prototype/shared'
import { useBroadcastChannel } from '../../../providers'

interface UseDraggableOptions<T extends DragData> {
  data: T
  broadcastOnDragEnd?: boolean
}

interface DraggableState {
  isDragging: boolean
}

type DraggableReturn<E extends HTMLElement> = [DraggableState, React.RefObject<E>]

export function useDraggable<T extends DragData, E extends HTMLElement = HTMLDivElement>({
  data,
  broadcastOnDragEnd = true,
}: UseDraggableOptions<T>): DraggableReturn<E> {
  const ref = useRef<E>(null)
  const [isDragging, setIsDragging] = useState(false)
  const { broadcast } = useBroadcastChannel()

  const handleDragStart = useCallback((e: DragEvent) => {
    e.dataTransfer?.setData(DRAG_DATA_KEY, JSON.stringify(data))
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy'
    setIsDragging(true)

    if (!broadcastOnDragEnd) {
      broadcast(data)
    }
  }, [data, broadcast, broadcastOnDragEnd])

  const handleDragEnd = useCallback(() => {
    setIsDragging(false)
    if (broadcastOnDragEnd) {
      broadcast(data)
    }
  }, [data, broadcast, broadcastOnDragEnd])

  useEffect(() => {
    const element = ref.current
    if (!element) return

    element.draggable = true
    element.addEventListener('dragstart', handleDragStart)
    element.addEventListener('dragend', handleDragEnd)

    return () => {
      element.removeEventListener('dragstart', handleDragStart)
      element.removeEventListener('dragend', handleDragEnd)
    }
  }, [handleDragStart, handleDragEnd])

  return [{ isDragging }, ref]
}

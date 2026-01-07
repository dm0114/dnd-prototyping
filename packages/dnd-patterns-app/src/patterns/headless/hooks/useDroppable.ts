import { useRef, useState, useCallback, useEffect } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { DRAG_DATA_KEY } from '@dnd-prototype/shared'
import { useBroadcastChannelSubscribe } from '../../../providers'

interface UseDroppableOptions<T extends DragData> {
  onDrop: (data: T) => void
  accept?: T['type'][]
}

interface DroppableState {
  isDragOver: boolean
}

type DroppableReturn<E extends HTMLElement> = [DroppableState, React.RefObject<E>]

export function useDroppable<T extends DragData, E extends HTMLElement = HTMLDivElement>({
  onDrop,
  accept,
}: UseDroppableOptions<T>): DroppableReturn<E> {
  const ref = useRef<E>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const counter = useRef(0)

  const handleDrop = useCallback((data: DragData) => {
    if (accept && !accept.includes(data.type as T['type'])) {
      return
    }
    onDrop(data as T)
  }, [onDrop, accept])

  useBroadcastChannelSubscribe(handleDrop)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault()
      counter.current++
      if (counter.current === 1) setIsDragOver(true)
    }

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault()
      counter.current--
      if (counter.current === 0) setIsDragOver(false)
    }

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault()
    }

    const handleDropEvent = (e: DragEvent) => {
      e.preventDefault()
      counter.current = 0
      setIsDragOver(false)

      const rawData = e.dataTransfer?.getData(DRAG_DATA_KEY)
      if (!rawData) return

      const data = JSON.parse(rawData) as DragData
      handleDrop(data)
    }

    element.addEventListener('dragenter', handleDragEnter)
    element.addEventListener('dragleave', handleDragLeave)
    element.addEventListener('dragover', handleDragOver)
    element.addEventListener('drop', handleDropEvent)

    return () => {
      element.removeEventListener('dragenter', handleDragEnter)
      element.removeEventListener('dragleave', handleDragLeave)
      element.removeEventListener('dragover', handleDragOver)
      element.removeEventListener('drop', handleDropEvent)
    }
  }, [handleDrop])

  return [{ isDragOver }, ref]
}

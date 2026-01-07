import { useState, useRef, useCallback } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { DRAG_DATA_KEY } from '@dnd-prototype/shared'
import { useBroadcastChannelSubscribe } from '../../../providers'

interface UseDndTargetOptions<T extends DragData> {
  onDrop: (data: T) => void
  accept?: T['type'][]
}

interface DndTargetProps {
  onDragEnter: (e: React.DragEvent) => void
  onDragLeave: (e: React.DragEvent) => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent) => void
}

interface UseDndTargetReturn {
  isDragOver: boolean
  targetProps: DndTargetProps
}

export function useDndTarget<T extends DragData>({
  onDrop,
  accept,
}: UseDndTargetOptions<T>): UseDndTargetReturn {
  const [isDragOver, setIsDragOver] = useState(false)
  const counter = useRef(0)

  const handleDrop = useCallback((data: DragData) => {
    if (accept && !accept.includes(data.type as T['type'])) {
      return
    }
    onDrop(data as T)
  }, [onDrop, accept])

  useBroadcastChannelSubscribe(handleDrop)

  const onDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    counter.current++
    if (counter.current === 1) setIsDragOver(true)
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    counter.current--
    if (counter.current === 0) setIsDragOver(false)
  }, [])

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const onDropEvent = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    counter.current = 0
    setIsDragOver(false)

    const rawData = e.dataTransfer.getData(DRAG_DATA_KEY)
    if (!rawData) return

    const data = JSON.parse(rawData) as DragData
    handleDrop(data)
  }, [handleDrop])

  return {
    isDragOver,
    targetProps: {
      onDragEnter,
      onDragLeave,
      onDragOver,
      onDrop: onDropEvent,
    },
  }
}

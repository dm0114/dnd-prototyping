import { useState, useRef, useCallback, type ReactElement } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { DRAG_DATA_KEY } from '@dnd-prototype/shared'
import { useBroadcastChannelSubscribe } from '../../../../providers'

interface DropTargetRenderProps {
  isDragOver: boolean
}

interface DropTargetProps<T extends DragData> {
  onDrop: (data: T) => void
  accept?: T['type'][]
  children: (props: DropTargetRenderProps) => ReactElement
}

export function DropTarget<T extends DragData>({
  onDrop,
  accept,
  children,
}: DropTargetProps<T>) {
  const [isDragOver, setIsDragOver] = useState(false)
  const counter = useRef(0)

  const handleDrop = useCallback((data: DragData) => {
    if (accept && !accept.includes(data.type as T['type'])) {
      return
    }
    onDrop(data as T)
  }, [onDrop, accept])

  useBroadcastChannelSubscribe(handleDrop)

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    counter.current++
    if (counter.current === 1) setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    counter.current--
    if (counter.current === 0) setIsDragOver(false)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const handleDropEvent = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    counter.current = 0
    setIsDragOver(false)

    const rawData = e.dataTransfer.getData(DRAG_DATA_KEY)
    if (!rawData) return

    const data = JSON.parse(rawData) as DragData
    handleDrop(data)
  }, [handleDrop])

  const child = children({ isDragOver })

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDropEvent}
      style={{ display: 'contents' }}
    >
      {child}
    </div>
  )
}

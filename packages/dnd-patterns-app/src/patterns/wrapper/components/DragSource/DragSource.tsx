import { useState, useCallback, type ReactElement } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { DRAG_DATA_KEY } from '@dnd-prototype/shared'
import { useBroadcastChannel } from '../../../../providers'

interface DragSourceRenderProps {
  isDragging: boolean
}

interface DragSourceProps<T extends DragData> {
  data: T
  children: (props: DragSourceRenderProps) => ReactElement
  broadcastOnDragEnd?: boolean
}

export function DragSource<T extends DragData>({
  data,
  children,
  broadcastOnDragEnd = true,
}: DragSourceProps<T>) {
  const [isDragging, setIsDragging] = useState(false)
  const { broadcast } = useBroadcastChannel()

  const handleDragStart = useCallback((e: React.DragEvent) => {
    e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(data))
    e.dataTransfer.effectAllowed = 'copy'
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

  const child = children({ isDragging })

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      style={{ display: 'contents' }}
    >
      {child}
    </div>
  )
}

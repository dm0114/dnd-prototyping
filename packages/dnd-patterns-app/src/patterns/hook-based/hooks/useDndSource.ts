import { useCallback } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { DRAG_DATA_KEY } from '@dnd-prototype/shared'
import { useBroadcastChannel } from '../../../providers'

interface UseDndSourceOptions<T extends DragData> {
  getData: () => T
  broadcastOnDragEnd?: boolean
}

interface DndSourceProps {
  draggable: true
  onDragStart: (e: React.DragEvent) => void
  onDragEnd: (e: React.DragEvent) => void
}

export function useDndSource<T extends DragData>({
  getData,
  broadcastOnDragEnd = true,
}: UseDndSourceOptions<T>): DndSourceProps {
  const { broadcast } = useBroadcastChannel()

  const onDragStart = useCallback((e: React.DragEvent) => {
    const data = getData()
    e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(data))
    e.dataTransfer.effectAllowed = 'copy'

    if (!broadcastOnDragEnd) {
      broadcast(data)
    }
  }, [getData, broadcast, broadcastOnDragEnd])

  const onDragEnd = useCallback(() => {
    if (broadcastOnDragEnd) {
      const data = getData()
      broadcast(data)
    }
  }, [getData, broadcast, broadcastOnDragEnd])

  return {
    draggable: true,
    onDragStart,
    onDragEnd,
  }
}

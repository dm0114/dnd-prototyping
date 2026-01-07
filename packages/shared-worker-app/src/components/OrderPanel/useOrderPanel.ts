import { useState, useCallback } from 'react'
import type { DragData, FileDragItem } from '@dnd-prototype/shared'
import { DRAG_DATA_KEY } from '@dnd-prototype/shared'
import { useSharedWorker, useSharedWorkerSubscribe } from '../../providers'
import type { OrderFile } from './types'

const mockFiles: OrderFile[] = [
  { id: '1', name: 'contract.pdf', size: 1500000, url: 'https://example.com/contract.pdf', source: 'order' },
  { id: '2', name: 'invoice.pdf', size: 750000, url: 'https://example.com/invoice.pdf', source: 'order' },
]

export function useOrderPanel() {
  const [files, setFiles] = useState<OrderFile[]>(mockFiles)
  const [isDragOver, setIsDragOver] = useState(false)

  const { broadcast } = useSharedWorker()

  const handleExternalReceive = useCallback((data: DragData) => {
    if (data.type !== 'FILE') return

    const newFiles: OrderFile[] = data.items.map(item => ({
      id: `ext-${Date.now()}-${item.id}`,
      name: item.name,
      size: item.size,
      url: item.url,
      source: 'external' as const,
    }))

    setFiles(prev => [...prev, ...newFiles])
  }, [])

  useSharedWorkerSubscribe(handleExternalReceive)

  const createDragHandlers = useCallback((file: OrderFile) => {
    const item: FileDragItem = {
      type: 'FILE',
      id: file.id,
      name: file.name,
      url: file.url,
      size: file.size,
    }

    const dragData: DragData = {
      type: 'FILE',
      items: [item],
    }

    return {
      onDragStart: (e: React.DragEvent) => {
        e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(dragData))
        e.dataTransfer.effectAllowed = 'copy'
      },
      onDragEnd: () => {
        broadcast(dragData)
      },
    }
  }, [broadcast])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const rawData = e.dataTransfer.getData(DRAG_DATA_KEY)
    if (!rawData) return

    const data = JSON.parse(rawData) as DragData
    if (data.type !== 'FILE') return

    const newFiles: OrderFile[] = data.items.map(item => ({
      id: `drop-${Date.now()}-${item.id}`,
      name: item.name,
      size: item.size,
      url: item.url,
      source: 'external' as const,
    }))

    setFiles(prev => [...prev, ...newFiles])
  }, [])

  const dropZoneProps = {
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(true)
    },
    onDragLeave: () => setIsDragOver(false),
    onDrop: handleDrop,
  }

  return {
    files,
    isDragOver,
    dropZoneProps,
    createDragHandlers,
  }
}

import { useState, useCallback } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { useLocalStorage, useLocalStorageSubscribe } from '../../providers'

export interface OrderFile {
  id: string
  name: string
  size: number
}

export function useOrderPanel() {
  const [files, setFiles] = useState<OrderFile[]>([])
  const { broadcast } = useLocalStorage()

  const handleDrop = useCallback((data: DragData) => {
    if (data.type === 'file') {
      const newFile: OrderFile = {
        id: data.payload.id,
        name: data.payload.name,
        size: data.payload.size,
      }
      setFiles(prev => [...prev, newFile])
    }
  }, [])

  useLocalStorageSubscribe(handleDrop)

  const handleLocalDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const jsonData = e.dataTransfer.getData('application/json')
    if (jsonData) {
      const data = JSON.parse(jsonData) as DragData
      if (data.type === 'file') {
        const newFile: OrderFile = {
          id: data.payload.id,
          name: data.payload.name,
          size: data.payload.size,
        }
        setFiles(prev => [...prev, newFile])
      }
    }
  }, [])

  const handleFileDragStart = useCallback((file: OrderFile, e: React.DragEvent) => {
    const dragData: DragData = {
      type: 'file',
      payload: { ...file, url: '' },
    }
    e.dataTransfer.setData('application/json', JSON.stringify(dragData))
    e.dataTransfer.effectAllowed = 'copy'
    broadcast(dragData)
  }, [broadcast])

  const removeFile = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id))
  }, [])

  return { files, handleLocalDrop, handleFileDragStart, removeFile }
}

import { useState, useCallback } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { useLocalStorageSubscribe } from '../../providers'

export function useMailWrite() {
  const [droppedItems, setDroppedItems] = useState<DragData[]>([])

  const handleDrop = useCallback((data: DragData) => {
    setDroppedItems(prev => [...prev, data])
  }, [])

  useLocalStorageSubscribe(handleDrop)

  const handleLocalDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const jsonData = e.dataTransfer.getData('application/json')
    if (jsonData) {
      const data = JSON.parse(jsonData) as DragData
      setDroppedItems(prev => [...prev, data])
    }
  }, [])

  return { droppedItems, handleLocalDrop }
}

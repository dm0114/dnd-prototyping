import { useState, useCallback } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { useDndTarget } from '../../hooks'
import type { OrderItem } from './types'

export function useOrderPanel() {
  const [items, setItems] = useState<OrderItem[]>([])

  const handleDrop = useCallback((data: DragData) => {
    const newItems: OrderItem[] = data.items.map(item => ({
      id: `order-${Date.now()}-${item.id}`,
      name: item.name,
      type: data.type === 'EMAIL' ? 'email' : 'file',
      sourceId: item.id,
    }))
    setItems(prev => [...prev, ...newItems])
  }, [])

  const { isDragOver, targetProps } = useDndTarget<DragData>({
    onDrop: handleDrop,
  })

  const removeItem = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id))
  }, [])

  return {
    items,
    isDragOver,
    removeItem,
    dropZoneProps: targetProps,
  }
}

import { useCallback } from 'react'
import type { DragData, Email } from '@dnd-prototype/shared'
import { useLocalStorage } from '../../providers'

export function useEmailList() {
  const { broadcast } = useLocalStorage()

  const handleDragToExternal = useCallback((data: DragData) => {
    broadcast(data)
  }, [broadcast])

  const handleEmailDragStart = useCallback((email: Email, event: React.DragEvent) => {
    const dragData: DragData = {
      type: 'email',
      payload: email,
    }
    event.dataTransfer.setData('application/json', JSON.stringify(dragData))
    event.dataTransfer.effectAllowed = 'copy'
    handleDragToExternal(dragData)
  }, [handleDragToExternal])

  return { handleEmailDragStart }
}

import { useContext, useEffect } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { PostMessageContext } from './context'

export function usePostMessage() {
  const context = useContext(PostMessageContext)

  if (!context) {
    throw new Error('usePostMessage must be used within a PostMessageProvider')
  }

  return context
}

export function usePostMessageSubscribe(onReceive: (data: DragData) => void) {
  const { subscribe } = usePostMessage()

  useEffect(() => {
    const unsubscribe = subscribe(onReceive)
    return unsubscribe
  }, [subscribe, onReceive])
}

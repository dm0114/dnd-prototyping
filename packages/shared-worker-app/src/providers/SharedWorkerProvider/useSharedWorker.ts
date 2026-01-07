import { useContext, useEffect } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { SharedWorkerContext } from './context'

export function useSharedWorker() {
  const context = useContext(SharedWorkerContext)

  if (!context) {
    throw new Error('useSharedWorker must be used within a SharedWorkerProvider')
  }

  return context
}

export function useSharedWorkerSubscribe(onReceive: (data: DragData) => void) {
  const { subscribe } = useSharedWorker()

  useEffect(() => {
    const unsubscribe = subscribe(onReceive)
    return unsubscribe
  }, [subscribe, onReceive])
}

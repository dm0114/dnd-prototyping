import { useContext, useEffect } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { LocalStorageContext } from './LocalStorageProvider'

export function useLocalStorage() {
  const context = useContext(LocalStorageContext)
  if (!context) {
    throw new Error('useLocalStorage must be used within LocalStorageProvider')
  }
  return context
}

export function useLocalStorageSubscribe(onReceive: (data: DragData) => void) {
  const { subscribe } = useLocalStorage()

  useEffect(() => {
    return subscribe(onReceive)
  }, [subscribe, onReceive])
}

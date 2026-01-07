import { createContext, useCallback, useEffect, useRef, type ReactNode } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import type { LocalStorageContextValue } from './types'

const STORAGE_KEY = 'dnd-local-storage'

export const LocalStorageContext = createContext<LocalStorageContextValue | null>(null)

interface LocalStorageProviderProps {
  children: ReactNode
}

export function LocalStorageProvider({ children }: LocalStorageProviderProps) {
  const listenersRef = useRef<Set<(data: DragData) => void>>(new Set())

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const data = JSON.parse(event.newValue) as { payload: DragData; timestamp: number }
          console.log('[localStorage] Received:', data.payload)
          listenersRef.current.forEach(listener => listener(data.payload))
        } catch (e) {
          console.error('Failed to parse localStorage data:', e)
        }
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const broadcast = useCallback((data: DragData) => {
    const value = JSON.stringify({ payload: data, timestamp: Date.now() })
    console.log('[localStorage] Broadcasting:', data)
    localStorage.setItem(STORAGE_KEY, value)
    // storage 이벤트는 같은 탭에서 발생하지 않으므로, 즉시 삭제하여 다음 메시지를 받을 수 있게 함
    setTimeout(() => localStorage.removeItem(STORAGE_KEY), 100)
  }, [])

  const subscribe = useCallback((listener: (data: DragData) => void) => {
    listenersRef.current.add(listener)
    return () => {
      listenersRef.current.delete(listener)
    }
  }, [])

  return (
    <LocalStorageContext.Provider value={{ broadcast, subscribe }}>
      {children}
    </LocalStorageContext.Provider>
  )
}

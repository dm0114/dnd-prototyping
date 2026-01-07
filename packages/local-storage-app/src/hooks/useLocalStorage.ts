import { useEffect, useCallback } from 'react'
import type { DragData } from '@dnd-prototype/shared'

const STORAGE_KEY = 'dnd-local-storage'

export function useLocalStorage(onReceive: (data: DragData) => void) {
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const data = JSON.parse(event.newValue) as { payload: DragData; timestamp: number }
          console.log('[localStorage] Received:', data.payload)
          onReceive(data.payload)
        } catch (e) {
          console.error('Failed to parse localStorage data:', e)
        }
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [onReceive])

  const broadcast = useCallback((data: DragData) => {
    const value = JSON.stringify({ payload: data, timestamp: Date.now() })
    console.log('[localStorage] Broadcasting:', data)
    localStorage.setItem(STORAGE_KEY, value)
    // storage 이벤트는 같은 탭에서 발생하지 않으므로, 즉시 삭제하여 다음 메시지를 받을 수 있게 함
    setTimeout(() => localStorage.removeItem(STORAGE_KEY), 100)
  }, [])

  return { broadcast }
}

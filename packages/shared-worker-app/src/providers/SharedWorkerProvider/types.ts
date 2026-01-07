import type { ReactNode } from 'react'
import type { DragData } from '@dnd-prototype/shared'

export interface SharedWorkerContextValue {
  broadcast: (data: DragData) => void
  subscribe: (listener: (data: DragData) => void) => () => void
  connected: boolean
  error: string | null
}

export interface SharedWorkerProviderProps {
  children: ReactNode
}

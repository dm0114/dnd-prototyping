import type { ReactNode } from 'react'
import type { DragData } from '@dnd-prototype/shared'

export interface PostMessageContextValue {
  broadcast: (data: DragData) => void
  subscribe: (listener: (data: DragData) => void) => () => void
  openPopup: (type: 'mailwrite' | 'orderpanel') => void
  isChild: boolean
}

export interface PostMessageProviderProps {
  children: ReactNode
}

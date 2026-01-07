import type { DragData } from '@dnd-prototype/shared'

export interface LocalStorageContextValue {
  broadcast: (data: DragData) => void
  subscribe: (listener: (data: DragData) => void) => () => void
}

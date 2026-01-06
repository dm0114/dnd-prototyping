// Types (only interfaces and type aliases)
export type {
  DragData,
  DragItem,
  EmailDragItem,
  FileDragItem,
  DndMessage,
  DropValidation,
} from './types'

// Values (const objects) - types with same names are automatically included
export {
  DragDataType,
  DragSource,
  DndMessageType,
  DRAG_DATA_KEY,
} from './types'

// Hooks
export { useDndSource } from './useDndSource'
export { useDndTarget } from './useDndTarget'

// Components
export * from './components'

// Utilities
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

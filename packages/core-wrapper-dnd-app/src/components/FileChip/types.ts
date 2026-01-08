import type { FileItem } from '../../dnd'

export interface FileChipProps {
  file: FileItem
  isSelected?: boolean
  onSelect?: () => void
}

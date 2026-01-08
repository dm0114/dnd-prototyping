export interface FileData {
  id: string
  name: string
  size: number
  url: string
}

export interface FileChipProps {
  file: FileData
  isSelected?: boolean
  onSelect?: () => void
}

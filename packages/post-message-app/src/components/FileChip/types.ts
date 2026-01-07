export interface FileInfo {
  id: string
  name: string
  size: number
  url: string
}

export interface FileChipProps {
  file: FileInfo
  isSelected?: boolean
  onSelect?: () => void
}

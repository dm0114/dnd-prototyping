import type { DragData, FileDragItem } from '../types'
import { DragSource, DRAG_DATA_KEY } from '../types'

export interface FileInfo {
  id: string
  name: string
  size: number
  url: string
}

interface FileChipProps {
  file: FileInfo
  isSelected?: boolean
  onSelect?: () => void
  onDragToExternal?: (data: DragData) => void
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FileChip({ file, isSelected, onSelect, onDragToExternal }: FileChipProps) {
  const handleDragStart = (e: React.DragEvent) => {
    const item: FileDragItem = {
      type: 'FILE',
      id: file.id,
      name: file.name,
      url: file.url,
      size: file.size,
    }

    const dragData: DragData = {
      type: 'FILE',
      items: [item],
      source: DragSource.EMAIL_DETAIL,
    }

    e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(dragData))
    e.dataTransfer.effectAllowed = 'copy'
  }

  const handleDragEnd = () => {
    const item: FileDragItem = {
      type: 'FILE',
      id: file.id,
      name: file.name,
      url: file.url,
      size: file.size,
    }

    const dragData: DragData = {
      type: 'FILE',
      items: [item],
      source: DragSource.EMAIL_DETAIL,
    }

    onDragToExternal?.(dragData)
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onSelect}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 12px',
        background: isSelected ? '#3b82f6' : '#f3f4f6',
        color: isSelected ? 'white' : '#374151',
        borderRadius: 6,
        cursor: 'grab',
        userSelect: 'none',
      }}
    >
      <span>📎</span>
      <span>{file.name}</span>
      <span style={{ opacity: 0.7, fontSize: 12 }}>{formatFileSize(file.size)}</span>
    </div>
  )
}

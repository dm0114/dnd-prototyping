import type { DragData, FileDragItem } from '@dnd-prototype/shared'
import { formatFileSize } from '@dnd-prototype/shared'
import { DragSource } from '../DragSource'

interface FileChipProps {
  file: {
    id: string
    name: string
    size: number
    url: string
  }
  isSelected?: boolean
  onSelect?: () => void
}

export function FileChip({ file, isSelected, onSelect }: FileChipProps) {
  const item: FileDragItem = {
    type: 'FILE',
    id: file.id,
    name: file.name,
    url: file.url,
    size: file.size,
  }

  const dragData: DragData = { type: 'FILE', items: [item] }

  return (
    <DragSource data={dragData}>
      {({ isDragging }) => (
        <div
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
            opacity: isDragging ? 0.5 : 1,
          }}
        >
          <span>📎</span>
          <span>{file.name}</span>
          <span style={{ opacity: 0.7, fontSize: 12 }}>{formatFileSize(file.size)}</span>
        </div>
      )}
    </DragSource>
  )
}

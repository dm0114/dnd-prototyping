import { formatFileSize } from '@dnd-prototype/shared'
import { useDraggable, DND_TYPES } from '../../dnd'
import type { FileChipProps } from './types'

export function FileChip({ file, isSelected, onSelect }: FileChipProps) {
  // ✨ NEW: useDraggable Hook 사용
  const { isDragging, dragHandlers } = useDraggable({
    type: DND_TYPES.FILE,
    data: { file },
  })

  return (
    <div
      {...dragHandlers}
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
  )
}

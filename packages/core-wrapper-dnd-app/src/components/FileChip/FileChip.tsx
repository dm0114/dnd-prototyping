import { useCallback } from 'react'
import { formatFileSize } from '@dnd-prototype/shared'
import { useDraggable, DragTypes } from '../../dnd'
import type { FileChipProps } from './types'

export function FileChip({ file, isSelected, onSelect }: FileChipProps) {
  const getData = useCallback(
    () => ({ file }),
    [file]
  )

  const { isDragging, props } = useDraggable(DragTypes.FILE, getData)

  return (
    <div
      {...props}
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

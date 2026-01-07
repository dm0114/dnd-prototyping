import type { DragData, FileDragItem } from '@dnd-prototype/shared'
import { DRAG_DATA_KEY, formatFileSize } from '@dnd-prototype/shared'
import { useBroadcastChannel } from '../../../../providers'
import type { FileChipProps } from './types'

export function FileChip({ file, isSelected, onSelect }: FileChipProps) {
  const { broadcast } = useBroadcastChannel()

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
    }

    broadcast(dragData)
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

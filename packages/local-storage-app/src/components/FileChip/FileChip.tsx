import type { DragData } from '@dnd-prototype/shared'
import { useLocalStorage } from '../../providers'
import type { FileChipProps } from './types'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FileChip({ file }: FileChipProps) {
  const { broadcast } = useLocalStorage()

  const handleDragStart = (e: React.DragEvent) => {
    const dragData: DragData = {
      type: 'file',
      payload: file,
    }
    e.dataTransfer.setData('application/json', JSON.stringify(dragData))
    e.dataTransfer.effectAllowed = 'copy'
    broadcast(dragData)
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 8px',
        background: '#e3f2fd',
        borderRadius: 16,
        fontSize: 12,
        cursor: 'grab',
      }}
    >
      <span>📄</span>
      <span>{file.name}</span>
      <span style={{ color: '#666' }}>({formatFileSize(file.size)})</span>
    </div>
  )
}

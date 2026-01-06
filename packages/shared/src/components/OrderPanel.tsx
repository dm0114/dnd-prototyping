import { useState } from 'react'
import type { DragData, FileDragItem } from '../types'
import { DragSource, DRAG_DATA_KEY } from '../types'

export interface OrderFile {
  id: string
  name: string
  size: number
  url: string
  source: 'order' | 'external'
}

interface OrderPanelProps {
  onReceiveExternal?: (handler: (data: DragData) => void) => void
  onDragToExternal?: (data: DragData) => void
}

const mockFiles: OrderFile[] = [
  { id: '1', name: 'contract.pdf', size: 1500000, url: 'https://example.com/contract.pdf', source: 'order' },
  { id: '2', name: 'invoice.pdf', size: 750000, url: 'https://example.com/invoice.pdf', source: 'order' },
]

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function OrderPanel({ onReceiveExternal, onDragToExternal }: OrderPanelProps) {
  const [files, setFiles] = useState<OrderFile[]>(mockFiles)
  const [isDragOver, setIsDragOver] = useState(false)

  // 외부에서 파일 수신 핸들러 등록
  onReceiveExternal?.((data: DragData) => {
    if (data.type !== 'FILE') return

    const newFiles: OrderFile[] = data.items.map(item => ({
      id: `ext-${Date.now()}-${item.id}`,
      name: item.name,
      size: item.size,
      url: item.url,
      source: 'external' as const,
    }))

    setFiles(prev => [...prev, ...newFiles])
  })

  const handleDragStart = (file: OrderFile) => (e: React.DragEvent) => {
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
      source: DragSource.ORDER_PANEL,
    }

    e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(dragData))
    e.dataTransfer.effectAllowed = 'copy'
  }

  const handleDragEnd = (file: OrderFile) => () => {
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
      source: DragSource.ORDER_PANEL,
    }

    onDragToExternal?.(dragData)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const rawData = e.dataTransfer.getData(DRAG_DATA_KEY)
    if (!rawData) return

    const data = JSON.parse(rawData) as DragData
    if (data.type !== 'FILE') return

    const newFiles: OrderFile[] = data.items.map(item => ({
      id: `drop-${Date.now()}-${item.id}`,
      name: item.name,
      size: item.size,
      url: item.url,
      source: 'external' as const,
    }))

    setFiles(prev => [...prev, ...newFiles])
  }

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
      <h3>📦 Order Panel</h3>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        style={{
          padding: 16,
          marginBottom: 16,
          border: `2px dashed ${isDragOver ? '#3b82f6' : '#d1d5db'}`,
          borderRadius: 6,
          background: isDragOver ? '#eff6ff' : '#f9fafb',
          textAlign: 'center',
        }}
      >
        📁 파일을 여기에 드롭
      </div>

      {/* File List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {files.map(file => (
          <div
            key={file.id}
            draggable
            onDragStart={handleDragStart(file)}
            onDragEnd={handleDragEnd(file)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: 8,
              background: '#f3f4f6',
              borderRadius: 4,
              cursor: 'grab',
            }}
          >
            <span>📄</span>
            <span style={{ flex: 1 }}>{file.name}</span>
            <span style={{
              fontSize: 11,
              padding: '2px 6px',
              background: file.source === 'external' ? '#fef3c7' : '#dbeafe',
              borderRadius: 4,
            }}>
              {file.source}
            </span>
            <span style={{ opacity: 0.6, fontSize: 12 }}>{formatFileSize(file.size)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

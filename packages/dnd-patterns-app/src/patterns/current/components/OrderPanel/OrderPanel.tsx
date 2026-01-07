import { useOrderPanel } from './useOrderPanel'
import { formatFileSize } from '@dnd-prototype/shared'

export function OrderPanel() {
  const { files, isDragOver, dropZoneProps, createDragHandlers } = useOrderPanel()

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
      <h3>📦 Order Panel</h3>

      {/* Drop Zone */}
      <div
        {...dropZoneProps}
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
        {files.map(file => {
          const dragHandlers = createDragHandlers(file)
          return (
            <div
              key={file.id}
              draggable
              {...dragHandlers}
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
          )
        })}
      </div>
    </div>
  )
}

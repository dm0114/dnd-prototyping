import { useOrderPanel } from './useOrderPanel'
import { formatFileSize } from '@dnd-prototype/shared'

export function OrderPanel() {
  const { files, isDragOver, dropZoneProps, createDragHandlers } = useOrderPanel()

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
      <h3>📦 Order Panel (Drop Target + Drag Source)</h3>

      <div style={{
        marginBottom: 12,
        padding: 8,
        background: '#fef3c7',
        borderRadius: 6,
        fontSize: 12,
        color: '#92400e'
      }}>
        <strong>🔬 실험:</strong> subscribe() 없이 dataTransfer만 사용
      </div>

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
              {...dragHandlers}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: 8,
                background: file.source === 'external' ? '#fef3c7' : '#f3f4f6',
                border: `1px solid ${file.source === 'external' ? '#fbbf24' : '#e5e7eb'}`,
                borderRadius: 4,
                cursor: 'grab',
              }}
            >
              <span>📄</span>
              <span style={{ flex: 1 }}>{file.name}</span>
              <span style={{
                fontSize: 11,
                padding: '2px 6px',
                background: file.source === 'external' ? '#fbbf24' : '#dbeafe',
                color: file.source === 'external' ? '#92400e' : '#1e40af',
                borderRadius: 4,
                fontWeight: 'bold',
              }}>
                {file.source === 'external' ? '🌐 외부' : '📍 기본'}
              </span>
              <span style={{ opacity: 0.6, fontSize: 12 }}>{formatFileSize(file.size)}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

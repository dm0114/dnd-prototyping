import { Card } from '@dnd-prototype/shared'
import { useOrderPanel } from './useOrderPanel'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function OrderPanel() {
  const { files, handleLocalDrop, handleFileDragStart, removeFile } = useOrderPanel()

  return (
    <Card>
      <h3>📦 Order Panel (Drop Target + Drag Source)</h3>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleLocalDrop}
        style={{
          minHeight: 100,
          border: '2px dashed #ccc',
          borderRadius: 8,
          padding: 16,
          background: '#fafafa',
        }}
      >
        {files.length === 0 ? (
          <p style={{ color: '#999', margin: 0 }}>파일을 드롭하세요 (드래그하여 다른 곳으로 이동 가능)</p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {files.map(file => (
              <div
                key={file.id}
                draggable
                onDragStart={(e) => handleFileDragStart(file, e)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 8px',
                  background: '#fff3e0',
                  borderRadius: 16,
                  fontSize: 12,
                  cursor: 'grab',
                }}
              >
                <span>📄 {file.name}</span>
                <span style={{ color: '#666' }}>({formatFileSize(file.size)})</span>
                <button
                  onClick={() => removeFile(file.id)}
                  style={{
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    padding: '0 4px',
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}

import { useMailWrite } from './useMailWrite'
import { formatFileSize } from '@dnd-prototype/shared'

export function MailWrite() {
  const { attachments, isDragOver, removeAttachment, dropZoneProps } = useMailWrite()

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
      <h3>✍️ 새 메일 작성 (Drop Target)</h3>

      <div
        {...dropZoneProps}
        style={{
          minHeight: 120,
          padding: 16,
          border: `2px dashed ${isDragOver ? '#3b82f6' : '#d1d5db'}`,
          borderRadius: 6,
          background: isDragOver ? '#eff6ff' : '#f9fafb',
        }}
      >
        {attachments.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#6b7280' }}>
            📎 파일이나 이메일을 여기에 드롭하세요
          </p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {attachments.map(file => (
              <div
                key={file.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 8px',
                  background: file.type === 'email' ? '#dbeafe' : '#f3f4f6',
                  borderRadius: 4,
                  fontSize: 13,
                }}
              >
                <span style={{
                  fontSize: 10,
                  padding: '1px 4px',
                  background: file.type === 'email' ? '#3b82f6' : '#6b7280',
                  color: 'white',
                  borderRadius: 2,
                }}>
                  {file.type.toUpperCase()}
                </span>
                <span>📎 {file.name}</span>
                {file.size && (
                  <span style={{ opacity: 0.6 }}>({formatFileSize(file.size)})</span>
                )}
                <button
                  onClick={() => removeAttachment(file.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '0 2px',
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

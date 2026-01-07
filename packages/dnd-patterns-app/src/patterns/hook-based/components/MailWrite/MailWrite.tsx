import { Card, formatFileSize } from '@dnd-prototype/shared'
import { useMailWrite } from './useMailWrite'

export function MailWrite() {
  const { attachments, isDragOver, removeAttachment, dropZoneProps } = useMailWrite()

  return (
    <Card>
      <h3>✉️ 메일 작성 (Drop Target)</h3>
      <div
        {...dropZoneProps}
        style={{
          minHeight: 120,
          padding: 16,
          border: `2px dashed ${isDragOver ? '#3b82f6' : '#d1d5db'}`,
          borderRadius: 8,
          background: isDragOver ? '#eff6ff' : 'transparent',
          transition: 'all 0.2s',
        }}
      >
        {attachments.length === 0 ? (
          <p style={{ color: '#9ca3af', textAlign: 'center', margin: 0 }}>
            이메일이나 파일을 여기에 드롭하세요
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {attachments.map(attachment => (
              <div
                key={attachment.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  background: '#f3f4f6',
                  borderRadius: 4,
                }}
              >
                <span>
                  {attachment.type === 'email' ? '📧' : '📎'} {attachment.name}
                  {attachment.size && (
                    <span style={{ marginLeft: 8, color: '#9ca3af' }}>
                      ({formatFileSize(attachment.size)})
                    </span>
                  )}
                </span>
                <button
                  onClick={() => removeAttachment(attachment.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 16,
                  }}
                >
                  ❌
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}

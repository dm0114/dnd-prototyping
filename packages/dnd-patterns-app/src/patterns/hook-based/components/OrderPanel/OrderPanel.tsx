import { Card } from '@dnd-prototype/shared'
import { useOrderPanel } from './useOrderPanel'

export function OrderPanel() {
  const { items, isDragOver, removeItem, dropZoneProps } = useOrderPanel()

  return (
    <Card>
      <h3>📦 오더 패널 (Drop Target)</h3>
      <div
        {...dropZoneProps}
        style={{
          minHeight: 120,
          padding: 16,
          border: `2px dashed ${isDragOver ? '#10b981' : '#d1d5db'}`,
          borderRadius: 8,
          background: isDragOver ? '#ecfdf5' : 'transparent',
          transition: 'all 0.2s',
        }}
      >
        {items.length === 0 ? (
          <p style={{ color: '#9ca3af', textAlign: 'center', margin: 0 }}>
            이메일이나 파일을 여기에 드롭하여 오더에 추가
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {items.map(item => (
              <div
                key={item.id}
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
                  {item.type === 'email' ? '📧' : '📎'} {item.name}
                </span>
                <button
                  onClick={() => removeItem(item.id)}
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

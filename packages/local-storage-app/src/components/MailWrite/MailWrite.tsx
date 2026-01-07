import { Card } from '@dnd-prototype/shared'
import { useMailWrite } from './useMailWrite'

export function MailWrite() {
  const { droppedItems, handleLocalDrop } = useMailWrite()

  return (
    <Card>
      <h3>✍️ 새 메일 작성 (Drop Target)</h3>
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
        {droppedItems.length === 0 ? (
          <p style={{ color: '#999', margin: 0 }}>여기에 이메일이나 파일을 드롭하세요</p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {droppedItems.map((item, idx) => (
              <li key={idx}>
                {item.type === 'email' ? `📧 ${item.payload.subject}` : `📄 ${item.payload.name}`}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}

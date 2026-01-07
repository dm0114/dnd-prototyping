import { Card, type Email } from '@dnd-prototype/shared'
import { useEmailList } from './useEmailList'

const mockEmails: Email[] = [
  { id: '1', subject: 'B/L 서류 확인 요청', from: 'shipping@example.com', date: '2024-01-15' },
  { id: '2', subject: 'Invoice 수정 요청', from: 'finance@example.com', date: '2024-01-14' },
  { id: '3', subject: '선적 일정 변경 안내', from: 'logistics@example.com', date: '2024-01-13' },
]

export function EmailList() {
  const { handleEmailDragStart } = useEmailList()

  return (
    <Card>
      <h3>📧 이메일 목록 (Drag Source)</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {mockEmails.map(email => (
          <li
            key={email.id}
            draggable
            onDragStart={(e) => handleEmailDragStart(email, e)}
            style={{
              padding: '8px 12px',
              margin: '4px 0',
              background: '#f5f5f5',
              borderRadius: '4px',
              cursor: 'grab',
            }}
          >
            <strong>{email.subject}</strong>
            <br />
            <small>{email.from} - {email.date}</small>
          </li>
        ))}
      </ul>
    </Card>
  )
}

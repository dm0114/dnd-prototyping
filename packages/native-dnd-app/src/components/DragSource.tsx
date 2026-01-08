import { useState } from 'react'

const DRAG_DATA_KEY = 'application/x-dnd-data'

interface DragItem {
  id: string
  name: string
  type: string
}

const items: DragItem[] = [
  { id: '1', name: 'invoice.pdf', type: 'FILE' },
  { id: '2', name: 'report.xlsx', type: 'FILE' },
  { id: '3', name: '중요 이메일', type: 'EMAIL' },
]

export function DragSource() {
  const [draggingId, setDraggingId] = useState<string | null>(null)

  const handleDragStart = (e: React.DragEvent, item: DragItem) => {
    console.log('[DragSource] dragstart:', item)

    // ✨ 핵심: dataTransfer에 데이터 저장
    e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(item))
    e.dataTransfer.setData('text/plain', item.name) // 폴백용
    e.dataTransfer.effectAllowed = 'copy'

    setDraggingId(item.id)
  }

  const handleDragEnd = () => {
    console.log('[DragSource] dragend')
    setDraggingId(null)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map(item => (
        <div
          key={item.id}
          draggable
          onDragStart={(e) => handleDragStart(e, item)}
          onDragEnd={handleDragEnd}
          style={{
            padding: '12px 16px',
            background: draggingId === item.id ? '#e0e7ff' : '#fff',
            border: '1px solid #ddd',
            borderRadius: 8,
            cursor: 'grab',
            opacity: draggingId === item.id ? 0.5 : 1,
            transition: 'all 0.2s',
          }}
        >
          {item.type === 'FILE' ? '📎' : '📧'} {item.name}
        </div>
      ))}

      <div style={{
        marginTop: 16,
        padding: 12,
        background: '#f0f9ff',
        borderRadius: 8,
        fontSize: 12,
        color: '#0369a1'
      }}>
        <strong>💡 테스트 방법:</strong>
        <br />
        1. 위 아이템을 드래그해서
        <br />
        2. 같은 창의 Drop Target에 드롭
        <br />
        3. 팝업 창의 Drop Target에 드롭
      </div>
    </div>
  )
}

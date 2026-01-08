import { useState } from 'react'

const DRAG_DATA_KEY = 'application/x-dnd-data'

interface DroppedItem {
  id: string
  name: string
  type: string
  droppedAt: number
  source: 'same-window' | 'cross-window' | 'unknown'
}

export function DropTarget() {
  const [isDragOver, setIsDragOver] = useState(false)
  const [droppedItems, setDroppedItems] = useState<DroppedItem[]>([])
  const [dragCounter, setDragCounter] = useState(0)

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    setDragCounter(prev => {
      if (prev === 0) setIsDragOver(true)
      return prev + 1
    })

    // 드래그 중에는 타입만 확인 가능 (Protected Mode)
    console.log('[DropTarget] dragenter - types:', e.dataTransfer.types)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setDragCounter(prev => {
      if (prev === 1) setIsDragOver(false)
      return prev - 1
    })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    setDragCounter(0)

    // ✨ 핵심: dataTransfer에서 데이터 읽기
    const rawData = e.dataTransfer.getData(DRAG_DATA_KEY)
    const textData = e.dataTransfer.getData('text/plain')

    console.log('[DropTarget] drop - rawData:', rawData)
    console.log('[DropTarget] drop - textData:', textData)
    console.log('[DropTarget] drop - types:', e.dataTransfer.types)

    if (rawData) {
      try {
        const item = JSON.parse(rawData)
        const droppedItem: DroppedItem = {
          ...item,
          droppedAt: Date.now(),
          source: detectSource(),
        }
        setDroppedItems(prev => [droppedItem, ...prev])
      } catch (err) {
        console.error('[DropTarget] JSON parse error:', err)
      }
    } else if (textData) {
      // 폴백: text/plain만 있는 경우
      const droppedItem: DroppedItem = {
        id: crypto.randomUUID(),
        name: textData,
        type: 'TEXT',
        droppedAt: Date.now(),
        source: 'unknown',
      }
      setDroppedItems(prev => [droppedItem, ...prev])
    } else {
      console.log('[DropTarget] No data received!')
    }
  }

  // 소스 감지 (같은 창 vs 다른 창)
  const detectSource = (): 'same-window' | 'cross-window' => {
    // 이 함수는 실제로는 정확히 판단하기 어려움
    // 실험용으로 document.hasFocus() 사용
    return document.hasFocus() ? 'same-window' : 'cross-window'
  }

  return (
    <div>
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        style={{
          minHeight: 150,
          padding: 20,
          border: `2px dashed ${isDragOver ? '#3b82f6' : '#ddd'}`,
          borderRadius: 8,
          background: isDragOver ? '#eff6ff' : '#fafafa',
          transition: 'all 0.2s',
          textAlign: 'center',
        }}
      >
        {isDragOver ? (
          <div style={{ color: '#3b82f6', fontWeight: 'bold' }}>
            🎯 여기에 드롭하세요!
          </div>
        ) : (
          <div style={{ color: '#999' }}>
            📥 드래그해서 여기에 드롭
          </div>
        )}
      </div>

      {droppedItems.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <h4 style={{ marginBottom: 8, color: '#333' }}>
            드롭된 아이템 ({droppedItems.length})
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {droppedItems.map((item, idx) => (
              <div
                key={`${item.id}-${item.droppedAt}`}
                style={{
                  padding: '8px 12px',
                  background: item.source === 'cross-window' ? '#fef3c7' : '#dcfce7',
                  border: `1px solid ${item.source === 'cross-window' ? '#fbbf24' : '#22c55e'}`,
                  borderRadius: 6,
                  fontSize: 13,
                }}
              >
                <span>{item.type === 'FILE' ? '📎' : item.type === 'EMAIL' ? '📧' : '📝'}</span>
                <span style={{ marginLeft: 8 }}>{item.name}</span>
                <span style={{
                  marginLeft: 8,
                  fontSize: 11,
                  color: item.source === 'cross-window' ? '#92400e' : '#166534',
                  fontWeight: 'bold'
                }}>
                  ({item.source === 'cross-window' ? '🌐 다른 창' : '📍 같은 창'})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

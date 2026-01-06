import { useEffect, useRef, useCallback, useMemo } from 'react'
import {
  EmailList,
  FileChip,
  OrderPanel,
  MailWrite,
} from '@dnd-prototype/shared'
import type { DragData } from '@dnd-prototype/shared'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-alpine.css'

const mockFiles = [
  { id: '1', name: 'invoice.pdf', size: 1024000, url: 'https://example.com/invoice.pdf' },
  { id: '2', name: 'packing_list.xlsx', size: 512000, url: 'https://example.com/packing.xlsx' },
  { id: '3', name: 'photo.jpg', size: 2048000, url: 'https://example.com/photo.jpg' },
]

const STORAGE_KEY = 'dnd-local-storage'

function useLocalStorage(onReceive: (data: DragData) => void) {
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const data = JSON.parse(event.newValue) as { payload: DragData; timestamp: number }
          console.log('[localStorage] Received:', data.payload)
          onReceive(data.payload)
        } catch (e) {
          console.error('Failed to parse localStorage data:', e)
        }
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [onReceive])

  const broadcast = useCallback((data: DragData) => {
    const value = JSON.stringify({ payload: data, timestamp: Date.now() })
    console.log('[localStorage] Broadcasting:', data)
    localStorage.setItem(STORAGE_KEY, value)
    // storage 이벤트는 같은 탭에서 발생하지 않으므로, 즉시 삭제하여 다음 메시지를 받을 수 있게 함
    setTimeout(() => localStorage.removeItem(STORAGE_KEY), 100)
  }, [])

  return { broadcast }
}

// URL 파라미터로 팝업 모드 결정
type PopupMode = 'main' | 'mailwrite' | 'orderpanel'

function getPopupMode(): PopupMode {
  const params = new URLSearchParams(window.location.search)
  const popup = params.get('popup')
  if (popup === 'mailwrite') return 'mailwrite'
  if (popup === 'orderpanel') return 'orderpanel'
  return 'main'
}

function openPopup(type: 'mailwrite' | 'orderpanel') {
  const width = 500
  const height = 400
  const left = window.screenX + (type === 'mailwrite' ? 100 : 650)
  const top = window.screenY + 100
  window.open(
    `${window.location.origin}?popup=${type}`,
    `popup-${type}`,
    `width=${width},height=${height},left=${left},top=${top}`
  )
}

export default function App() {
  const popupMode = useMemo(() => getPopupMode(), [])
  const mailWriteHandlerRef = useRef<((data: DragData) => void) | null>(null)
  const orderPanelHandlerRef = useRef<((data: DragData) => void) | null>(null)

  const handleExternalReceive = useCallback((data: DragData) => {
    mailWriteHandlerRef.current?.(data)
    orderPanelHandlerRef.current?.(data)
  }, [])

  const { broadcast } = useLocalStorage(handleExternalReceive)

  const handleDragToExternal = useCallback((data: DragData) => {
    broadcast(data)
  }, [broadcast])

  // MailWrite 팝업 모드
  if (popupMode === 'mailwrite') {
    return (
      <div style={{ padding: 16, height: '100vh', boxSizing: 'border-box' }}>
        <div style={{ marginBottom: 12, padding: 8, background: '#dc2626', color: 'white', borderRadius: 6, fontSize: 13 }}>
          💾 localStorage - 새 메일 작성 (팝업)
        </div>
        <MailWrite onReceiveExternal={(handler) => { mailWriteHandlerRef.current = handler }} />
      </div>
    )
  }

  // OrderPanel 팝업 모드
  if (popupMode === 'orderpanel') {
    return (
      <div style={{ padding: 16, height: '100vh', boxSizing: 'border-box' }}>
        <div style={{ marginBottom: 12, padding: 8, background: '#dc2626', color: 'white', borderRadius: 6, fontSize: 13 }}>
          💾 localStorage - Order Panel (팝업)
        </div>
        <OrderPanel
          onReceiveExternal={(handler) => { orderPanelHandlerRef.current = handler }}
          onDragToExternal={handleDragToExternal}
        />
      </div>
    )
  }

  // 메인 뷰
  return (
    <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto' }}>
      <header style={{ marginBottom: 20, padding: 16, background: '#dc2626', color: 'white', borderRadius: 8 }}>
        <h1 style={{ margin: 0 }}>💾 localStorage Architecture</h1>
        <p style={{ margin: '8px 0 0', opacity: 0.8 }}>
          Cross-window 통신: localStorage + storage event 사용
        </p>
        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          <button
            onClick={() => openPopup('mailwrite')}
            style={{
              padding: '8px 16px',
              background: 'white',
              color: '#dc2626',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            ✍️ 새 메일 작성 (팝업)
          </button>
          <button
            onClick={() => openPopup('orderpanel')}
            style={{
              padding: '8px 16px',
              background: 'white',
              color: '#dc2626',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            📦 Order Panel (팝업)
          </button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <EmailList onDragToExternal={handleDragToExternal} />

          <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
            <h3>📎 첨부파일 (Drag Source)</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {mockFiles.map(file => (
                <FileChip key={file.id} file={file} onDragToExternal={handleDragToExternal} />
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <MailWrite onReceiveExternal={(handler) => { mailWriteHandlerRef.current = handler }} />
          <OrderPanel
            onReceiveExternal={(handler) => { orderPanelHandlerRef.current = handler }}
            onDragToExternal={handleDragToExternal}
          />
        </div>
      </div>

      <footer style={{ marginTop: 20, padding: 12, background: '#f3f4f6', borderRadius: 8, fontSize: 13 }}>
        💡 <strong>테스트:</strong> 위 버튼으로 팝업을 열고, 드래그하여 팝업에 드롭하세요.
        <br />
        ⚠️ <strong>주의:</strong> localStorage의 storage event는 **같은 탭에서는 발생하지 않습니다** (팝업에서만 수신).
      </footer>
    </div>
  )
}

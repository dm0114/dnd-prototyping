import { useEffect, useRef, useCallback, useState, useMemo } from 'react'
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

// SharedWorker 코드 (inline)
const workerCode = `
  const connections = [];

  onconnect = (e) => {
    const port = e.ports[0];
    connections.push(port);

    port.onmessage = (event) => {
      // Broadcast to all other connections
      connections.forEach((p) => {
        if (p !== port) {
          p.postMessage(event.data);
        }
      });
    };

    port.start();
  };
`

function useSharedWorker(onReceive: (data: DragData) => void) {
  const workerRef = useRef<SharedWorker | null>(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const blob = new Blob([workerCode], { type: 'application/javascript' })
      const workerUrl = URL.createObjectURL(blob)

      workerRef.current = new SharedWorker(workerUrl, { name: 'dnd-shared-worker' })

      workerRef.current.port.onmessage = (event: MessageEvent<DragData>) => {
        console.log('[SharedWorker] Received:', event.data)
        onReceive(event.data)
      }

      workerRef.current.port.start()
      setConnected(true)

      return () => {
        workerRef.current?.port.close()
        URL.revokeObjectURL(workerUrl)
      }
    } catch (e) {
      setError('SharedWorker not supported in this browser')
      console.error('SharedWorker error:', e)
    }
  }, [onReceive])

  const broadcast = useCallback((data: DragData) => {
    if (workerRef.current) {
      console.log('[SharedWorker] Broadcasting:', data)
      workerRef.current.port.postMessage(data)
    }
  }, [])

  return { broadcast, connected, error }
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

  const { broadcast, connected, error } = useSharedWorker(handleExternalReceive)

  const handleDragToExternal = useCallback((data: DragData) => {
    broadcast(data)
  }, [broadcast])

  // MailWrite 팝업 모드
  if (popupMode === 'mailwrite') {
    return (
      <div style={{ padding: 16, height: '100vh', boxSizing: 'border-box' }}>
        <div style={{ marginBottom: 12, padding: 8, background: '#059669', color: 'white', borderRadius: 6, fontSize: 13 }}>
          👷 SharedWorker - 새 메일 작성 (팝업) {connected && '✅'}
        </div>
        <MailWrite onReceiveExternal={(handler) => { mailWriteHandlerRef.current = handler }} />
      </div>
    )
  }

  // OrderPanel 팝업 모드
  if (popupMode === 'orderpanel') {
    return (
      <div style={{ padding: 16, height: '100vh', boxSizing: 'border-box' }}>
        <div style={{ marginBottom: 12, padding: 8, background: '#059669', color: 'white', borderRadius: 6, fontSize: 13 }}>
          👷 SharedWorker - Order Panel (팝업) {connected && '✅'}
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
      <header style={{ marginBottom: 20, padding: 16, background: '#059669', color: 'white', borderRadius: 8 }}>
        <h1 style={{ margin: 0 }}>👷 SharedWorker Architecture</h1>
        <p style={{ margin: '8px 0 0', opacity: 0.8 }}>
          Cross-window 통신: SharedWorker API 사용
          {connected && ' ✅ Connected'}
          {error && ` ❌ ${error}`}
        </p>
        {!error && (
          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <button
              onClick={() => openPopup('mailwrite')}
              style={{
                padding: '8px 16px',
                background: 'white',
                color: '#059669',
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
                color: '#059669',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              📦 Order Panel (팝업)
            </button>
          </div>
        )}
      </header>

      {error ? (
        <div style={{ padding: 20, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8 }}>
          <p>❌ SharedWorker가 지원되지 않습니다.</p>
          <p>다른 브라우저(Chrome, Firefox, Edge)에서 시도해주세요.</p>
        </div>
      ) : (
        <>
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
            ⚠️ SharedWorker는 모든 탭/팝업이 같은 Worker 인스턴스를 공유합니다.
          </footer>
        </>
      )}
    </div>
  )
}

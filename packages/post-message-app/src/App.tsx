import { useEffect, useRef, useCallback, useState } from 'react'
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

const MESSAGE_TYPE = 'DND_POST_MESSAGE'

interface PostMessageData {
  type: typeof MESSAGE_TYPE
  payload: DragData
}

function usePostMessage(onReceive: (data: DragData) => void) {
  const childWindowRef = useRef<Window | null>(null)
  const [isChild] = useState(() => window.opener !== null)

  useEffect(() => {
    const handleMessage = (event: MessageEvent<PostMessageData>) => {
      if (event.data?.type === MESSAGE_TYPE) {
        console.log('[postMessage] Received:', event.data.payload)
        onReceive(event.data.payload)
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [onReceive])

  const openChildWindow = useCallback(() => {
    childWindowRef.current = window.open(
      window.location.href,
      'post-message-child',
      'width=800,height=600'
    )
  }, [])

  const broadcast = useCallback((data: DragData) => {
    const message: PostMessageData = { type: MESSAGE_TYPE, payload: data }

    if (isChild && window.opener) {
      // Child → Parent
      window.opener.postMessage(message, '*')
      console.log('[postMessage] Sent to parent:', data)
    } else if (childWindowRef.current && !childWindowRef.current.closed) {
      // Parent → Child
      childWindowRef.current.postMessage(message, '*')
      console.log('[postMessage] Sent to child:', data)
    }
  }, [isChild])

  return { broadcast, openChildWindow, isChild }
}

export default function App() {
  const mailWriteHandlerRef = useRef<((data: DragData) => void) | null>(null)
  const orderPanelHandlerRef = useRef<((data: DragData) => void) | null>(null)

  const handleExternalReceive = useCallback((data: DragData) => {
    mailWriteHandlerRef.current?.(data)
    orderPanelHandlerRef.current?.(data)
  }, [])

  const { broadcast, openChildWindow, isChild } = usePostMessage(handleExternalReceive)

  const handleDragToExternal = useCallback((data: DragData) => {
    console.log('[postMessage] Broadcasting:', data)
    broadcast(data)
  }, [broadcast])

  return (
    <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto' }}>
      <header style={{ marginBottom: 20, padding: 16, background: '#7c3aed', color: 'white', borderRadius: 8 }}>
        <h1 style={{ margin: 0 }}>📬 postMessage Architecture</h1>
        <p style={{ margin: '8px 0 0', opacity: 0.8 }}>
          Cross-window 통신: window.postMessage API 사용
          {isChild && ' (Child Window)'}
        </p>
        {!isChild && (
          <button
            onClick={openChildWindow}
            style={{
              marginTop: 8,
              padding: '8px 16px',
              background: 'white',
              color: '#7c3aed',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            팝업 윈도우 열기
          </button>
        )}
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
        💡 <strong>테스트:</strong> "팝업 윈도우 열기" 버튼을 클릭하여 자식 윈도우를 열고, 드래그하면 통신됩니다.
      </footer>
    </div>
  )
}

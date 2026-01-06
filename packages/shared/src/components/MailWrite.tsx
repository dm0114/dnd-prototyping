import { useState, useRef, useCallback } from 'react'
import type { DragData } from '../types'
import { DRAG_DATA_KEY } from '../types'

interface AttachedFile {
  id: string
  name: string
  size?: number
  type: 'email' | 'file'
  source: string
}

interface MailWriteProps {
  onReceiveExternal?: (handler: (data: DragData) => void) => void
}

function formatFileSize(bytes?: number): string {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function MailWrite({ onReceiveExternal }: MailWriteProps) {
  const [attachments, setAttachments] = useState<AttachedFile[]>([])
  const [isDragOver, setIsDragOver] = useState(false)
  const counter = useRef(0)

  const handleDrop = useCallback((data: DragData) => {
    if (data.type === 'EMAIL') {
      const emailAttachments: AttachedFile[] = data.items
        .filter(email => email.emlUrl !== null)
        .map(email => ({
          id: `email-${Date.now()}-${email.id}`,
          name: `${email.subject}.eml`,
          type: 'email' as const,
          source: data.source,
        }))
      setAttachments(prev => [...prev, ...emailAttachments])
    } else {
      const fileAttachments: AttachedFile[] = data.items.map(file => ({
        id: `file-${Date.now()}-${file.id}`,
        name: file.name,
        size: file.size,
        type: 'file' as const,
        source: data.source,
      }))
      setAttachments(prev => [...prev, ...fileAttachments])
    }
  }, [])

  // 외부 (Cross-window) 수신 핸들러 등록
  onReceiveExternal?.(handleDrop)

  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    counter.current++
    if (counter.current === 1) setIsDragOver(true)
  }

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    counter.current--
    if (counter.current === 0) setIsDragOver(false)
  }

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const onDropEvent = (e: React.DragEvent) => {
    e.preventDefault()
    counter.current = 0
    setIsDragOver(false)

    const rawData = e.dataTransfer.getData(DRAG_DATA_KEY)
    if (!rawData) return

    const data = JSON.parse(rawData) as DragData
    handleDrop(data)
  }

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id))
  }

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
      <h3>✍️ 새 메일 작성 (Drop Target)</h3>

      <div
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDropEvent}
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

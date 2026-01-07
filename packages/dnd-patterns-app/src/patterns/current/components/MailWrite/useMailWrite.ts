import { useState, useRef, useCallback } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { DRAG_DATA_KEY } from '@dnd-prototype/shared'
import { useBroadcastChannelSubscribe } from '../../../../providers'
import type { AttachedFile } from './types'

export function useMailWrite() {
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
        }))
      setAttachments(prev => [...prev, ...emailAttachments])
    } else {
      const fileAttachments: AttachedFile[] = data.items.map(file => ({
        id: `file-${Date.now()}-${file.id}`,
        name: file.name,
        size: file.size,
        type: 'file' as const,
      }))
      setAttachments(prev => [...prev, ...fileAttachments])
    }
  }, [])

  useBroadcastChannelSubscribe(handleDrop)

  const onDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    counter.current++
    if (counter.current === 1) setIsDragOver(true)
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    counter.current--
    if (counter.current === 0) setIsDragOver(false)
  }, [])

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const onDropEvent = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    counter.current = 0
    setIsDragOver(false)

    const rawData = e.dataTransfer.getData(DRAG_DATA_KEY)
    if (!rawData) return

    const data = JSON.parse(rawData) as DragData
    handleDrop(data)
  }, [handleDrop])

  const removeAttachment = useCallback((id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id))
  }, [])

  return {
    attachments,
    isDragOver,
    removeAttachment,
    dropZoneProps: {
      onDragEnter,
      onDragLeave,
      onDragOver,
      onDrop: onDropEvent,
    },
  }
}

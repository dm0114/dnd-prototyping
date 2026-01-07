import { useState, useCallback } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { useDndTarget } from '../../hooks'
import type { AttachedFile } from './types'

export function useMailWrite() {
  const [attachments, setAttachments] = useState<AttachedFile[]>([])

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

  const { isDragOver, targetProps } = useDndTarget<DragData>({
    onDrop: handleDrop,
  })

  const removeAttachment = useCallback((id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id))
  }, [])

  return {
    attachments,
    isDragOver,
    removeAttachment,
    dropZoneProps: targetProps,
  }
}

import { useState, useCallback } from 'react'
import { useDroppable, DragTypes, DropEventOf, DropSource } from '../../dnd'
import type { AttachedFile } from './types'

type AcceptedTypes = typeof DragTypes.EMAIL | typeof DragTypes.FILE

export function useMailWrite() {
  const [attachments, setAttachments] = useState<AttachedFile[]>([])

  const handleDrop = useCallback(
    (event: DropEventOf<AcceptedTypes>, source: DropSource) => {
      console.log('[MailWrite] handleDrop:', { event, source })

      if (event.type === DragTypes.EMAIL) {
        // ✨ Discriminated Union: event.data.emails 자동 추론
        const emailAttachments: AttachedFile[] = event.data.emails.map((email) => ({
          id: `email-${Date.now()}-${email.id}`,
          name: `${email.subject}.eml`,
          type: 'email' as const,
          source,
        }))
        setAttachments((prev) => [...prev, ...emailAttachments])
      } else if (event.type === DragTypes.FILE) {
        // ✨ Discriminated Union: event.data.file 자동 추론
        const fileAttachment: AttachedFile = {
          id: `file-${Date.now()}-${event.data.file.id}`,
          name: event.data.file.name,
          size: event.data.file.size,
          type: 'file' as const,
          source,
        }
        setAttachments((prev) => [...prev, fileAttachment])
      }
    },
    []
  )

  const { isDragOver, activeType, props } = useDroppable([DragTypes.EMAIL, DragTypes.FILE], handleDrop)

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id))
  }, [])

  return {
    attachments,
    isDragOver,
    activeType,
    removeAttachment,
    dropZoneProps: props,
  }
}

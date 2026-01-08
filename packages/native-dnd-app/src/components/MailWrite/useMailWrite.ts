import { useState, useCallback } from 'react'
import { useDroppable, DND_TYPES, DndData, DropSource } from '../../dnd'
import type { AttachedFile } from './types'

type AcceptedTypes = typeof DND_TYPES.EMAIL | typeof DND_TYPES.FILE

export function useMailWrite() {
  const [attachments, setAttachments] = useState<AttachedFile[]>([])

  // ✨ NEW: 드롭 핸들러 - 타입별로 자동 완성!
  const handleDrop = useCallback(
    (type: AcceptedTypes, data: DndData<AcceptedTypes>, source: DropSource) => {
      console.log('[MailWrite] handleDrop:', { type, data, source })

      if (type === DND_TYPES.EMAIL) {
        // TypeScript: data.emails 자동 완성 ✅
        const emailData = data as DndData<typeof DND_TYPES.EMAIL>
        const emailAttachments: AttachedFile[] = emailData.emails.map((email) => ({
          id: `email-${Date.now()}-${email.id}`,
          name: `${email.subject}.eml`,
          type: 'email' as const,
          source,
        }))
        setAttachments((prev) => [...prev, ...emailAttachments])
      } else if (type === DND_TYPES.FILE) {
        // TypeScript: data.file 자동 완성 ✅
        const fileData = data as DndData<typeof DND_TYPES.FILE>
        const fileAttachment: AttachedFile = {
          id: `file-${Date.now()}-${fileData.file.id}`,
          name: fileData.file.name,
          size: fileData.file.size,
          type: 'file' as const,
          source,
        }
        setAttachments((prev) => [...prev, fileAttachment])
      }
    },
    []
  )

  // ✨ NEW: useDroppable Hook 사용
  const { isOver, activeType, dropHandlers } = useDroppable({
    accepts: [DND_TYPES.EMAIL, DND_TYPES.FILE],
    onDrop: handleDrop,
  })

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id))
  }, [])

  return {
    attachments,
    isDragOver: isOver,
    activeType,
    removeAttachment,
    dropZoneProps: dropHandlers,
  }
}

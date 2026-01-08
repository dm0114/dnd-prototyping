import { useState, useCallback } from 'react'
import { useDraggable, useDroppable, DND_TYPES, DndData, DropSource } from '../../dnd'
import type { OrderFile } from './types'

const mockFiles: OrderFile[] = [
  { id: '1', name: 'contract.pdf', size: 1500000, url: 'https://example.com/contract.pdf', source: 'order' },
  { id: '2', name: 'invoice.pdf', size: 750000, url: 'https://example.com/invoice.pdf', source: 'order' },
]

export function useOrderPanel() {
  const [files, setFiles] = useState<OrderFile[]>(mockFiles)

  // ✨ NEW: 드롭 핸들러
  const handleDrop = useCallback(
    (
      type: typeof DND_TYPES.FILE,
      data: DndData<typeof DND_TYPES.FILE>,
      source: DropSource
    ) => {
      console.log('[OrderPanel] handleDrop:', { type, data, source })

      const newFile: OrderFile = {
        id: `drop-${Date.now()}-${data.file.id}`,
        name: data.file.name,
        size: data.file.size,
        url: data.file.url,
        source: 'external',
      }

      setFiles((prev) => [...prev, newFile])
    },
    []
  )

  // ✨ NEW: useDroppable Hook
  const { isOver, dropHandlers } = useDroppable({
    accepts: [DND_TYPES.FILE],
    onDrop: handleDrop,
  })

  // ✨ NEW: 파일별 drag handlers 생성 함수
  const createDragHandlers = useCallback((file: OrderFile) => {
    // useDraggable은 Hook이라서 여기서 직접 호출 불가
    // 대신 inline으로 처리
    return {
      draggable: true,
      onDragStart: (e: React.DragEvent) => {
        e.dataTransfer.effectAllowed = 'copyMove'
        e.dataTransfer.setData(
          DND_TYPES.FILE,
          JSON.stringify({
            file: {
              id: file.id,
              name: file.name,
              size: file.size,
              url: file.url,
            },
          })
        )
        ;(window as any).__dndSourceWindow = window
      },
      onDragEnd: () => {
        ;(window as any).__dndSourceWindow = null
      },
    }
  }, [])

  return {
    files,
    isDragOver: isOver,
    dropZoneProps: dropHandlers,
    createDragHandlers,
  }
}

// ✨ 개별 파일용 Drag Hook (컴포넌트에서 사용)
export function useOrderFileDrag(file: OrderFile) {
  return useDraggable({
    type: DND_TYPES.FILE,
    data: {
      file: {
        id: file.id,
        name: file.name,
        size: file.size,
        url: file.url,
      },
    },
  })
}

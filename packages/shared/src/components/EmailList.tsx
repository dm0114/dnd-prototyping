import { useState, useCallback, useMemo } from 'react'
import { AgGridReact } from 'ag-grid-react'
import type { ColDef, SelectionChangedEvent } from 'ag-grid-community'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import type { DragData, EmailDragItem } from '../types'
import { DragSource, DRAG_DATA_KEY } from '../types'

ModuleRegistry.registerModules([AllCommunityModule])

export interface Email {
  no_eskey: string
  dc_subject: string
  dc_from: string
  eml_url: string | null
}

interface EmailListProps {
  onDragToExternal?: (data: DragData) => void
}

const mockEmails: Email[] = [
  { no_eskey: '1', dc_subject: '테스트 이메일 1', dc_from: 'sender@test.com', eml_url: 'https://example.com/1.eml' },
  { no_eskey: '2', dc_subject: '테스트 이메일 2', dc_from: 'another@test.com', eml_url: 'https://example.com/2.eml' },
  { no_eskey: '3', dc_subject: 'Draft 이메일 (첨부 불가)', dc_from: 'me@test.com', eml_url: null },
]

export function EmailList({ onDragToExternal }: EmailListProps) {
  const [rowData] = useState<Email[]>(mockEmails)
  const [selectedEmails, setSelectedEmails] = useState<Email[]>([])

  const columnDefs = useMemo<ColDef<Email>[]>(() => [
    {
      headerName: '',
      width: 50,
      suppressHeaderMenuButton: true,
      // dndSource: true → 외부 HTML5 DnD 소스로 사용
      dndSource: true,
      dndSourceOnRowDrag: (params) => {
        // 선택된 이메일들 또는 현재 드래그 중인 row
        const emails = selectedEmails.length > 0 ? selectedEmails : [params.rowNode.data as Email]

        const items: EmailDragItem[] = emails.map(email => ({
          type: 'EMAIL' as const,
          id: email.no_eskey,
          name: email.dc_subject,
          emlUrl: email.eml_url,
          subject: email.dc_subject,
          from: email.dc_from,
        }))

        const dragData: DragData = {
          type: 'EMAIL',
          items,
          source: DragSource.EMAIL_LIST,
        }

        // HTML5 DataTransfer에 데이터 설정 (외부 Drop Target용)
        params.dragEvent.dataTransfer?.setData(DRAG_DATA_KEY, JSON.stringify(dragData))

        // Cross-window 통신용
        onDragToExternal?.(dragData)
      },
    },
    { field: 'dc_subject', headerName: '제목', flex: 2 },
    { field: 'dc_from', headerName: '보낸사람', flex: 1 },
    {
      field: 'eml_url',
      headerName: '상태',
      width: 80,
      valueFormatter: (params) => params.value ? '' : 'Draft'
    },
  ], [selectedEmails, onDragToExternal])

  const onSelectionChanged = useCallback((event: SelectionChangedEvent<Email>) => {
    const selected = event.api.getSelectedRows()
    setSelectedEmails(selected)
  }, [])

  return (
    <div style={{ height: 300 }}>
      <h3>📨 이메일 목록 (AG Grid)</h3>
      <div style={{ height: 250 }} className="ag-theme-alpine">
        <AgGridReact<Email>
          rowData={rowData}
          columnDefs={columnDefs}
          rowSelection={{ mode: 'multiRow' }}
          onSelectionChanged={onSelectionChanged}
        />
      </div>
    </div>
  )
}

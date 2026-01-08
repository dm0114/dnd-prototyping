import { useState, useCallback, useMemo } from 'react'
import type { ColDef, SelectionChangedEvent, DndSourceOnRowDragParams } from 'ag-grid-community'
import { setDragData, DND_TYPES, EmailItem } from '../../dnd'
import type { Email } from './types'

const mockEmails: Email[] = [
  { no_eskey: '1', dc_subject: '테스트 이메일 1', dc_from: 'sender@test.com', eml_url: 'https://example.com/1.eml' },
  { no_eskey: '2', dc_subject: '테스트 이메일 2', dc_from: 'another@test.com', eml_url: 'https://example.com/2.eml' },
  { no_eskey: '3', dc_subject: 'Draft 이메일 (첨부 불가)', dc_from: 'me@test.com', eml_url: null },
  { no_eskey: '4', dc_subject: '중요 메일', dc_from: 'boss@company.com', eml_url: 'https://example.com/4.eml' },
  { no_eskey: '5', dc_subject: '회의 안건', dc_from: 'team@company.com', eml_url: 'https://example.com/5.eml' },
]

// Email → EmailItem 변환
function toEmailItem(email: Email): EmailItem {
  return {
    id: email.no_eskey,
    subject: email.dc_subject,
    sender: email.dc_from,
    emlUrl: email.eml_url,
  }
}

export function useEmailList() {
  const [rowData] = useState<Email[]>(mockEmails)
  const [selectedEmails, setSelectedEmails] = useState<Email[]>([])

  // ✨ NEW: setDragData 헬퍼 사용
  const handleDndSourceRowDrag = useCallback(
    (params: DndSourceOnRowDragParams<Email>) => {
      const emails = selectedEmails.length > 0 ? selectedEmails : [params.rowNode.data as Email]

      // Email[] → EmailItem[] 변환
      const emailItems: EmailItem[] = emails.map(toEmailItem)

      // ✨ setDragData 헬퍼로 간결하게!
      if (params.dragEvent.dataTransfer) {
        setDragData(params.dragEvent.dataTransfer, DND_TYPES.EMAIL, {
          emails: emailItems,
        })

        // 텍스트 폴백
        params.dragEvent.dataTransfer.setData(
          'text/plain',
          emailItems.map((e) => e.subject).join(', ')
        )
      }

      console.log('[EmailList] dragstart:', emailItems)
    },
    [selectedEmails]
  )

  const columnDefs = useMemo<ColDef<Email>[]>(
    () => [
      {
        headerName: '',
        width: 50,
        suppressHeaderMenuButton: true,
        dndSource: true,
        dndSourceOnRowDrag: handleDndSourceRowDrag,
      },
      { field: 'dc_subject', headerName: '제목', flex: 2 },
      { field: 'dc_from', headerName: '보낸사람', flex: 1 },
      {
        field: 'eml_url',
        headerName: '상태',
        width: 80,
        valueFormatter: (params) => (params.value ? '' : 'Draft'),
      },
    ],
    [handleDndSourceRowDrag]
  )

  const onSelectionChanged = useCallback((event: SelectionChangedEvent<Email>) => {
    const selected = event.api.getSelectedRows()
    setSelectedEmails(selected)
  }, [])

  return {
    rowData,
    columnDefs,
    onSelectionChanged,
  }
}

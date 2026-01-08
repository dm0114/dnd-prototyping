import { useState, useCallback, useMemo } from 'react'
import type { ColDef, SelectionChangedEvent } from 'ag-grid-community'
import { DragTypes, EmailItem, createAgGridDragHandler } from '../../dnd'
import type { Email } from './types'

const mockEmails: Email[] = [
  { no_eskey: '1', dc_subject: '테스트 이메일 1', dc_from: 'sender@test.com', eml_url: 'https://example.com/1.eml' },
  { no_eskey: '2', dc_subject: '테스트 이메일 2', dc_from: 'another@test.com', eml_url: 'https://example.com/2.eml' },
  { no_eskey: '3', dc_subject: 'Draft 이메일 (첨부 불가)', dc_from: 'me@test.com', eml_url: null },
  { no_eskey: '4', dc_subject: '중요 메일', dc_from: 'boss@company.com', eml_url: 'https://example.com/4.eml' },
  { no_eskey: '5', dc_subject: '회의 안건', dc_from: 'team@company.com', eml_url: 'https://example.com/5.eml' },
]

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

  /**
   * ag-grid dndSourceOnRowDrag - createAgGridDragHandler 사용
   */
  const handleDndSourceRowDrag = useMemo(
    () =>
      createAgGridDragHandler(
        DragTypes.EMAIL,
        (emails: Email[]) => ({ emails: emails.map(toEmailItem) }),
        () => (selectedEmails.length > 0 ? selectedEmails : null)
      ),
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

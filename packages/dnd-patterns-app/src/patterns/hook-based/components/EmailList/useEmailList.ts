import { useState, useCallback, useMemo } from 'react'
import type { ColDef, SelectionChangedEvent, DndSourceOnRowDragParams } from 'ag-grid-community'
import type { DragData, EmailDragItem } from '@dnd-prototype/shared'
import { DRAG_DATA_KEY } from '@dnd-prototype/shared'
import { useBroadcastChannel } from '../../../../providers'
import type { Email } from './types'

const mockEmails: Email[] = [
  { no_eskey: '1', dc_subject: '테스트 이메일 1', dc_from: 'sender@test.com', eml_url: 'https://example.com/1.eml' },
  { no_eskey: '2', dc_subject: '테스트 이메일 2', dc_from: 'another@test.com', eml_url: 'https://example.com/2.eml' },
  { no_eskey: '3', dc_subject: 'Draft 이메일 (첨부 불가)', dc_from: 'me@test.com', eml_url: null },
]

export function useEmailList() {
  const [rowData] = useState<Email[]>(mockEmails)
  const [selectedEmails, setSelectedEmails] = useState<Email[]>([])

  const { broadcast } = useBroadcastChannel()

  const handleDndSourceRowDrag = useCallback((params: DndSourceOnRowDragParams<Email>) => {
    const emails = selectedEmails.length > 0 ? selectedEmails : [params.rowNode.data as Email]

    const items: EmailDragItem[] = emails.map(email => ({
      type: 'EMAIL',
      id: email.no_eskey,
      name: email.dc_subject,
      emlUrl: email.eml_url,
      subject: email.dc_subject,
      from: email.dc_from,
    }))

    const dragData: DragData = {
      type: 'EMAIL',
      items,
    }

    params.dragEvent.dataTransfer?.setData(DRAG_DATA_KEY, JSON.stringify(dragData))
    broadcast(dragData)
  }, [selectedEmails, broadcast])

  const columnDefs = useMemo<ColDef<Email>[]>(() => [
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
      valueFormatter: (params) => params.value ? '' : 'Draft'
    },
  ], [handleDndSourceRowDrag])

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

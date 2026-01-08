/**
 * ag-grid Wrapper
 *
 * ag-grid의 dndSourceOnRowDrag 콜백에서 사용
 */

import { setDragData } from '../core'
import type { DragType, DropEventOf } from '../types'

interface AgGridDragParams<T = unknown> {
  dragEvent: DragEvent
  rowNode: { data: T | undefined }
}

/**
 * ag-grid rowDrag 핸들러 생성
 *
 * @example
 * const handleDndSourceRowDrag = createAgGridDragHandler(
 *   DragTypes.EMAIL,
 *   (emails) => ({ emails: emails.map(toEmailItem) }),
 *   () => selectedEmails.length > 0 ? selectedEmails : null
 * )
 *
 * // ColDef
 * { dndSource: true, dndSourceOnRowDrag: handleDndSourceRowDrag }
 */
export function createAgGridDragHandler<T extends DragType, RowData>(
  type: T,
  getData: (rows: RowData[]) => DropEventOf<T>['data'],
  getSelectedRows?: () => RowData[] | null
) {
  return (params: AgGridDragParams<RowData>) => {
    const selectedRows = getSelectedRows?.()
    const rowData = params.rowNode.data

    // undefined 체크
    if (!rowData) return

    const rows = selectedRows && selectedRows.length > 0
      ? selectedRows
      : [rowData]

    if (params.dragEvent.dataTransfer) {
      setDragData(params.dragEvent.dataTransfer, type, getData(rows))
    }
  }
}

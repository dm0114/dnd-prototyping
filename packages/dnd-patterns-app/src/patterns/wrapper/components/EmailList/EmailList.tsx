import { AgGridReact } from 'ag-grid-react'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import { Card } from '@dnd-prototype/shared'
import { useEmailList } from './useEmailList'

ModuleRegistry.registerModules([AllCommunityModule])

export function EmailList() {
  const { rowData, columnDefs, onSelectionChanged } = useEmailList()

  return (
    <Card>
      <h3>📧 이메일 목록 (Drag Source - AG Grid)</h3>
      <div style={{ height: 200 }}>
        <AgGridReact
          rowData={rowData}
          columnDefs={columnDefs}
          rowSelection="multiple"
          onSelectionChanged={onSelectionChanged}
          rowDragManaged={false}
          suppressMoveWhenRowDragging={true}
        />
      </div>
    </Card>
  )
}

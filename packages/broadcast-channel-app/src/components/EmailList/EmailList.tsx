import { AgGridReact } from 'ag-grid-react'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import { useEmailList } from './useEmailList'
import type { Email } from './types'

ModuleRegistry.registerModules([AllCommunityModule])

export function EmailList() {
  const { rowData, columnDefs, onSelectionChanged } = useEmailList()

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

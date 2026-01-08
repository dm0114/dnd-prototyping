import { AgGridReact } from 'ag-grid-react'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import { useEmailList } from './useEmailList'
import type { Email } from './types'

ModuleRegistry.registerModules([AllCommunityModule])

export function EmailList() {
  const { rowData, columnDefs, onSelectionChanged } = useEmailList()

  return (
    <div>
      <div style={{ height: 250 }} className="ag-theme-alpine">
        <AgGridReact<Email>
          rowData={rowData}
          columnDefs={columnDefs}
          rowSelection={{ mode: 'multiRow' }}
          onSelectionChanged={onSelectionChanged}
        />
      </div>
      <div style={{
        marginTop: 12,
        padding: 10,
        background: '#fef3c7',
        borderRadius: 6,
        fontSize: 12,
        color: '#92400e'
      }}>
        <strong>🔬 실험:</strong> broadcast() 없이 dataTransfer만 사용
      </div>
    </div>
  )
}

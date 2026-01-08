import { AgGridReact } from 'ag-grid-react'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import { useEmailList } from './useEmailList'
import type { Email } from './types'

ModuleRegistry.registerModules([AllCommunityModule])

export function EmailList() {
  const { rowData, columnDefs, onSelectionChanged } = useEmailList()

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
      <h3 style={{ margin: '0 0 12px', fontSize: 14 }}>
        ✉️ 이메일 목록 (ag-grid + Core 패턴)
      </h3>
      <div style={{ height: 200 }} className="ag-theme-alpine">
        <AgGridReact<Email>
          rowData={rowData}
          columnDefs={columnDefs}
          rowSelection={{ mode: 'multiRow' }}
          onSelectionChanged={onSelectionChanged}
        />
      </div>
      <div style={{ marginTop: 8, fontSize: 11, color: '#6b7280' }}>
        💡 행을 드래그해서 MailWrite에 드롭하세요
      </div>
    </div>
  )
}

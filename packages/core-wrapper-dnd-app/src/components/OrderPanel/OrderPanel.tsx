import { useState, useMemo } from 'react'
import { observer } from 'mobx-react-lite'
import { formatFileSize } from '@dnd-prototype/shared'
import { OrderPanelModel } from './OrderPanelModel'

export const OrderPanel = observer(function OrderPanel() {
  const [model] = useState(() => new OrderPanelModel())

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
      <h3 style={{ margin: '0 0 12px', fontSize: 14 }}>
        📦 Order Panel (MobX DropModel + DragModel)
      </h3>

      {/* Drop Zone */}
      <div
        {...model.drop.props}
        {...model.createDragModel}
        style={{
          padding: 16,
          marginBottom: 16,
          border: `2px dashed ${model.drop.isDragOver ? '#8b5cf6' : '#d1d5db'}`,
          borderRadius: 6,
          background: model.drop.isDragOver ? '#f5f3ff' : '#f9fafb',
          textAlign: 'center',
          transition: 'all 0.2s',
        }}
      >
        {model.drop.isDragOver ? (
          <span style={{ color: '#8b5cf6' }}>📥 MobX Model이 드롭 감지!</span>
        ) : (
          <span style={{ color: '#6b7280' }}>📁 파일을 여기에 드롭</span>
        )}
      </div>

      {/* File List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {model.files.map((file) => (
          <FileRow key={file.id} file={file} model={model} />
        ))}
      </div>

      <div style={{ marginTop: 12, fontSize: 11, color: '#6b7280' }}>
        🔷 MobX Model 기반 | 파일을 드래그해서 다른 곳에 드롭 가능
      </div>
    </div>
  )
})

/**
 * 개별 파일 행 - DragModel 사용
 */
const FileRow = observer(function FileRow({
  file,
  model,
}: {
  file: { id: string; name: string; size: number; source: string }
  model: OrderPanelModel
}) {
  const dragModel = useMemo(() => model.createDragModel(file as any), [model, file])

  return (
    <div
      {...dragModel.props}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: 8,
        background: file.source === 'external' ? '#fef3c7' : '#f3f4f6',
        border: `1px solid ${file.source === 'external' ? '#fbbf24' : '#e5e7eb'}`,
        borderRadius: 4,
        cursor: 'grab',
        opacity: dragModel.isDragging ? 0.5 : 1,
      }}
    >
      <span>📄</span>
      <span style={{ flex: 1 }}>{file.name}</span>
      <span
        style={{
          fontSize: 11,
          padding: '2px 6px',
          background: file.source === 'external' ? '#fbbf24' : '#dbeafe',
          color: file.source === 'external' ? '#92400e' : '#1e40af',
          borderRadius: 4,
          fontWeight: 'bold',
        }}
      >
        {file.source === 'external' ? '🌐 외부' : '📍 기본'}
      </span>
      <span style={{ opacity: 0.6, fontSize: 12 }}>{formatFileSize(file.size)}</span>
    </div>
  )
})

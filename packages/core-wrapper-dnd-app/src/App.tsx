/**
 * Core + Wrapper DnD Pattern Demo
 *
 * ADR-004 아키텍처 검증용 앱
 */

import { EmailList, FileChip, MailWrite, OrderPanel } from './components'
import type { FileItem } from './dnd'

const mockFiles: FileItem[] = [
  { id: 'f1', name: '계약서.pdf', size: 1024 * 150, url: 'https://example.com/contract.pdf' },
  { id: 'f2', name: '견적서.xlsx', size: 1024 * 85, url: 'https://example.com/quote.xlsx' },
  { id: 'f3', name: '이미지.png', size: 1024 * 320, url: 'https://example.com/image.png' },
]

export function App() {
  return (
    <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ margin: '0 0 8px', fontSize: 20 }}>
        Core + Wrapper DnD Pattern
      </h1>
      <p style={{ margin: '0 0 24px', color: '#6b7280', fontSize: 14 }}>
        ADR-004: 순수 Core 함수 + Hook/MobX Wrapper 이중화
      </p>

      {/* 아키텍처 설명 */}
      <div
        style={{
          marginBottom: 24,
          padding: 16,
          background: '#f0fdf4',
          border: '1px solid #86efac',
          borderRadius: 8,
          fontSize: 13,
        }}
      >
        <strong>📐 아키텍처</strong>
        <pre style={{ margin: '8px 0 0', fontFamily: 'monospace', fontSize: 12 }}>
{`createDropTarget / createDragSource  ← Core (순수 함수, 상태 없음)
        ↓
   ┌────┴────┐
useDrop    DropModel   ← Wrapper (각자 상태 관리)
useDrag    DragModel`}
        </pre>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* 왼쪽: Drag Sources */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* 이메일 목록 (ag-grid) */}
          <EmailList />

          {/* 파일 목록 (useDrag Hook) */}
          <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 14 }}>📁 파일 목록 (useDrag Hook)</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {mockFiles.map((file) => (
                <FileChip key={file.id} file={file} />
              ))}
            </div>
          </div>
        </div>

        {/* 오른쪽: Drop Targets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Hook 기반 Drop Target */}
          <MailWrite />

          {/* MobX Model 기반 Drop Target + Drag Source */}
          <OrderPanel />
        </div>
      </div>

      {/* 비교 테이블 */}
      <div
        style={{
          marginTop: 24,
          padding: 16,
          background: '#fef3c7',
          border: '1px solid #fcd34d',
          borderRadius: 8,
          fontSize: 13,
        }}
      >
        <strong>✨ Hook vs MobX Model 비교</strong>
        <table style={{ marginTop: 8, width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#fde68a' }}>
              <th style={{ padding: 8, textAlign: 'left', border: '1px solid #fbbf24' }}>항목</th>
              <th style={{ padding: 8, textAlign: 'left', border: '1px solid #fbbf24' }}>Hook (useDrag/useDrop)</th>
              <th style={{ padding: 8, textAlign: 'left', border: '1px solid #fbbf24' }}>MobX (DragModel/DropModel)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: 8, border: '1px solid #fcd34d' }}>사용 위치</td>
              <td style={{ padding: 8, border: '1px solid #fcd34d' }}>컴포넌트 내</td>
              <td style={{ padding: 8, border: '1px solid #fcd34d' }}>Model 클래스 내</td>
            </tr>
            <tr>
              <td style={{ padding: 8, border: '1px solid #fcd34d' }}>상태 관리</td>
              <td style={{ padding: 8, border: '1px solid #fcd34d' }}>useState</td>
              <td style={{ padding: 8, border: '1px solid #fcd34d' }}>observable</td>
            </tr>
            <tr>
              <td style={{ padding: 8, border: '1px solid #fcd34d' }}>예제</td>
              <td style={{ padding: 8, border: '1px solid #fcd34d' }}>FileChip, MailWrite</td>
              <td style={{ padding: 8, border: '1px solid #fcd34d' }}>OrderPanel</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

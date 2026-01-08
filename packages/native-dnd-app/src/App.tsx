import { useState } from 'react'
import { Page, Header, Footer, Grid, Column, Card, Button, appThemes } from '@dnd-prototype/shared'
import { EmailList } from './components/EmailList'
import { FileChip } from './components/FileChip'
import { MailWrite } from './components/MailWrite'
import { OrderPanel } from './components/OrderPanel'

const theme = appThemes.broadcastChannel

const mockFiles = [
  { id: 'f1', name: 'report.pdf', size: 1024000, url: 'https://example.com/report.pdf' },
  { id: 'f2', name: 'data.xlsx', size: 512000, url: 'https://example.com/data.xlsx' },
  { id: 'f3', name: 'photo.jpg', size: 2048000, url: 'https://example.com/photo.jpg' },
]

export default function App() {
  const [, setPopupWindow] = useState<Window | null>(null)

  const openPopup = () => {
    const popup = window.open(
      window.location.href,
      'drop-target',
      'width=700,height=600,left=750,top=100'
    )
    setPopupWindow(popup)
  }

  const isPopup = window.opener !== null

  return (
    <Page>
      <Header
        color={theme.primary}
        icon="🎯"
        title={isPopup ? "Drop Target (Popup)" : "Native DnD - Cross Window Test"}
        subtitle={isPopup
          ? "다른 창에서 드래그해서 여기에 드롭하세요"
          : "순수 HTML5 dataTransfer로 크로스 윈도우 DnD 테스트"
        }
      >
        {!isPopup && (
          <Button color={theme.primary} onClick={openPopup}>
            🪟 팝업 열기
          </Button>
        )}
      </Header>

      <Grid>
        {/* Left Column: Drag Sources */}
        <Column>
          <Card>
            <h3 style={{ marginBottom: 16, color: theme.primary }}>
              📨 이메일 목록 (Drag Source)
            </h3>
            <EmailList />
          </Card>

          <Card style={{ marginTop: 16 }}>
            <h3 style={{ marginBottom: 16, color: theme.primary }}>
              📎 첨부파일 (Drag Source)
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {mockFiles.map(file => (
                <FileChip key={file.id} file={file} />
              ))}
            </div>
            <div style={{
              marginTop: 12,
              padding: 8,
              background: '#fef3c7',
              borderRadius: 6,
              fontSize: 12,
              color: '#92400e'
            }}>
              <strong>🔬 실험:</strong> broadcast() 없이 dataTransfer만 사용
            </div>
          </Card>
        </Column>

        {/* Right Column: Drop Targets */}
        <Column>
          <Card>
            <MailWrite />
          </Card>

          <Card style={{ marginTop: 16 }}>
            <OrderPanel />
          </Card>
        </Column>
      </Grid>

      <Footer>
        <strong>🔬 실험 목적:</strong> BroadcastChannel/subscribe 없이 순수 dataTransfer만으로 크로스 윈도우 DnD 가능한지 테스트
        <br />
        • <strong>같은 창</strong>: dataTransfer.getData() ✅ 동작
        <br />
        • <strong>다른 창</strong>: dataTransfer가 창 경계 넘어 데이터 전달? ❓
        <br />
        <br />
        <span style={{ color: '#22c55e' }}>🟢 녹색/파란색 = 같은 창에서 드롭</span>
        {' | '}
        <span style={{ color: '#f59e0b' }}>🟡 노란색 = 다른 창에서 드롭 (성공 시)</span>
      </Footer>
    </Page>
  )
}

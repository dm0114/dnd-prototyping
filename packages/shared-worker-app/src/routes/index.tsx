import {
  appThemes,
  Page,
  Header,
  Footer,
  Button,
  Grid,
  Column,
  Card,
} from '@dnd-prototype/shared'
import { EmailList, FileChip, MailWrite, OrderPanel } from '../components'
import { useSharedWorker } from '../providers'

const theme = appThemes.sharedWorker

const mockFiles = [
  { id: '1', name: 'invoice.pdf', size: 1024000, url: 'https://example.com/invoice.pdf' },
  { id: '2', name: 'packing_list.xlsx', size: 512000, url: 'https://example.com/packing.xlsx' },
  { id: '3', name: 'photo.jpg', size: 2048000, url: 'https://example.com/photo.jpg' },
]

function openPopup(type: 'mailwrite' | 'orderpanel') {
  const width = 500
  const height = 400
  const left = window.screenX + (type === 'mailwrite' ? 100 : 650)
  const top = window.screenY + 100
  window.open(
    `${window.location.origin}/popup/${type}`,
    `popup-${type}`,
    `width=${width},height=${height},left=${left},top=${top}`
  )
}

export default function MainPage() {
  const { connected, error } = useSharedWorker()

  if (error) {
    return (
      <Page>
        <Header color={theme.primary} icon={theme.icon} title={`${theme.name} Architecture`} />
        <div style={{ padding: 20, background: '#fee2e2', borderRadius: 8 }}>
          <p>❌ SharedWorker가 지원되지 않습니다.</p>
          <p>다른 브라우저(Chrome, Firefox, Edge)에서 시도해주세요.</p>
        </div>
      </Page>
    )
  }

  return (
    <Page>
      <Header
        color={theme.primary}
        icon={theme.icon}
        title={`${theme.name} Architecture`}
        subtitle={<>Cross-window 통신: SharedWorker API + Provider 패턴{connected && ' ✅ Connected'}</>}
      >
        <Button color={theme.primary} onClick={() => openPopup('mailwrite')}>
          ✍️ 새 메일 작성 (팝업)
        </Button>
        <Button color={theme.primary} onClick={() => openPopup('orderpanel')}>
          📦 Order Panel (팝업)
        </Button>
      </Header>

      <Grid>
        <Column>
          <EmailList />
          <Card>
            <h3>📎 첨부파일 (Drag Source)</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {mockFiles.map(file => (
                <FileChip key={file.id} file={file} />
              ))}
            </div>
          </Card>
        </Column>

        <Column>
          <MailWrite />
          <OrderPanel />
        </Column>
      </Grid>

      <Footer>
        💡 <strong>테스트:</strong> 위 버튼으로 팝업을 열고, 드래그하여 팝업에 드롭하세요.
        <br />
        ⚠️ SharedWorker는 모든 탭/팝업이 같은 Worker 인스턴스를 공유합니다.
        <br />
        ✨ <strong>Provider 패턴:</strong> Props drilling 없이 Context로 직접 통신!
      </Footer>
    </Page>
  )
}

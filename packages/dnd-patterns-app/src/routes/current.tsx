import { Link } from 'react-router-dom'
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
import { EmailList, FileChip, MailWrite, OrderPanel } from '../patterns/current/components'

const theme = appThemes.broadcastChannel

const mockFiles = [
  { id: '1', name: 'invoice.pdf', size: 1024000, url: 'https://example.com/invoice.pdf' },
  { id: '2', name: 'packing_list.xlsx', size: 512000, url: 'https://example.com/packing.xlsx' },
  { id: '3', name: 'photo.jpg', size: 2048000, url: 'https://example.com/photo.jpg' },
]

export default function CurrentPage() {
  return (
    <Page>
      <Header
        color={theme.primary}
        icon="1️⃣"
        title="Current Pattern (ref/callback)"
        subtitle="현재 방식: 컴포넌트가 Provider 직접 사용"
      >
        <Link to="/">
          <Button color={theme.primary}>← 패턴 목록</Button>
        </Link>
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
        <strong>📝 Current Pattern 특징:</strong>
        <br />
        • 컴포넌트가 useBroadcastChannel() 직접 사용
        <br />
        • Props drilling 없음 (Provider 패턴)
        <br />
        • 각 컴포넌트에서 DnD 로직 직접 구현
      </Footer>
    </Page>
  )
}

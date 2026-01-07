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
import { EmailList, FileChip, MailWrite, OrderPanel } from '../patterns/headless/components'

const theme = appThemes.broadcastChannel

const mockFiles = [
  { id: '1', name: 'invoice.pdf', size: 1024000, url: 'https://example.com/invoice.pdf' },
  { id: '2', name: 'packing_list.xlsx', size: 512000, url: 'https://example.com/packing.xlsx' },
  { id: '3', name: 'photo.jpg', size: 2048000, url: 'https://example.com/photo.jpg' },
]

export default function HeadlessPage() {
  return (
    <Page>
      <Header
        color={theme.primary}
        icon="4️⃣"
        title="Headless Pattern (AIMS3 추천)"
        subtitle="useDraggable/useDroppable + ref 기반"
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
        <strong>📝 Headless Pattern 특징:</strong>
        <br />
        • ref 기반 연결: [state, ref] = useDraggable()
        <br />
        • 완전한 UI 자유도 - Hook은 로직만, 컴포넌트는 UI만
        <br />
        • MobX action 직접 연결 가능 (AIMS3에 적합)
      </Footer>
    </Page>
  )
}

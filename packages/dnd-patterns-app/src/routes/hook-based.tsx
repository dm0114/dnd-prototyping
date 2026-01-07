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
import { EmailList, FileChip, MailWrite, OrderPanel } from '../patterns/hook-based/components'

const theme = appThemes.broadcastChannel

const mockFiles = [
  { id: '1', name: 'invoice.pdf', size: 1024000, url: 'https://example.com/invoice.pdf' },
  { id: '2', name: 'packing_list.xlsx', size: 512000, url: 'https://example.com/packing.xlsx' },
  { id: '3', name: 'photo.jpg', size: 2048000, url: 'https://example.com/photo.jpg' },
]

export default function HookBasedPage() {
  return (
    <Page>
      <Header
        color={theme.primary}
        icon="2️⃣"
        title="Hook-based Pattern"
        subtitle="useDndSource/useDndTarget Hook으로 DnD 로직 캡슐화"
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
        <strong>📝 Hook-based Pattern 특징:</strong>
        <br />
        • useDndSource/useDndTarget Hook으로 DnD 로직 캡슐화
        <br />
        • 컴포넌트에서 &#123;...props&#125; spread로 간단히 적용
        <br />
        • Current 대비 보일러플레이트 감소
      </Footer>
    </Page>
  )
}

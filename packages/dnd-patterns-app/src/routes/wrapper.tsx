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
import { EmailList, FileChip, MailWrite, OrderPanel } from '../patterns/wrapper/components'

const theme = appThemes.broadcastChannel

const mockFiles = [
  { id: '1', name: 'invoice.pdf', size: 1024000, url: 'https://example.com/invoice.pdf' },
  { id: '2', name: 'packing_list.xlsx', size: 512000, url: 'https://example.com/packing.xlsx' },
  { id: '3', name: 'photo.jpg', size: 2048000, url: 'https://example.com/photo.jpg' },
]

export default function WrapperPage() {
  return (
    <Page>
      <Header
        color={theme.primary}
        icon="3️⃣"
        title="Wrapper Pattern (HOC)"
        subtitle="<DragSource>, <DropTarget> 컴포넌트 래핑"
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
        <strong>📝 Wrapper Pattern 특징:</strong>
        <br />
        • DragSource/DropTarget 컴포넌트로 래핑
        <br />
        • Render props로 isDragging/isDragOver 상태 전달
        <br />
        • 선언적 스타일로 코드 가독성 향상
      </Footer>
    </Page>
  )
}

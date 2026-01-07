import { Link } from 'react-router-dom'
import { Page, Header, Footer, Card, Grid, Column, appThemes } from '@dnd-prototype/shared'

const theme = appThemes.broadcastChannel

const patterns = [
  {
    path: '/current',
    icon: '1️⃣',
    name: 'Current (ref/callback)',
    description: '현재 방식: 컴포넌트가 Provider 직접 사용',
    pros: ['명시적 데이터 흐름', '디버깅 쉬움'],
    cons: ['보일러플레이트 많음', 'Props drilling'],
    codeExample: `// 각 컴포넌트에서 직접 구현
const { broadcast } = useBroadcastChannel()

const handleDragStart = (e) => {
  e.dataTransfer.setData(...)
  broadcast(data)
}`,
    apiComplexity: '⭐⭐⭐',
    boilerplate: '많음',
    recommendation: '',
  },
  {
    path: '/hook-based',
    icon: '2️⃣',
    name: 'Hook-based',
    description: 'useDndSource/useDndTarget Hook으로 DnD 로직 캡슐화',
    pros: ['컴포넌트 자체 완결', 'Props drilling 없음'],
    cons: ['Hook 규칙 제약', 'spread 필요'],
    codeExample: `// Hook이 props 반환
const sourceProps = useDndSource({
  getData: () => dragData,
})

return <div {...sourceProps}>...</div>`,
    apiComplexity: '⭐⭐',
    boilerplate: '중간',
    recommendation: '',
  },
  {
    path: '/wrapper',
    icon: '3️⃣',
    name: 'Wrapper (HOC)',
    description: '<DragSource>, <DropTarget> 컴포넌트 래핑',
    pros: ['선언적 코드', '읽기 쉬움'],
    cons: ['Wrapper hell', '렌더링 오버헤드'],
    codeExample: `// Render props 패턴
<DragSource data={dragData}>
  {({ isDragging }) => (
    <FileChip isDragging={isDragging} />
  )}
</DragSource>`,
    apiComplexity: '⭐',
    boilerplate: '적음',
    recommendation: '',
  },
  {
    path: '/headless',
    icon: '4️⃣',
    name: 'Headless (AIMS3 추천)',
    description: 'useDraggable/useDroppable + ref 기반',
    pros: ['MobX action 직접 연결', '완전한 UI 자유도'],
    cons: ['학습 곡선'],
    codeExample: `// ref 기반 연결
const [{ isDragging }, drag] =
  useDraggable({ data })

return <div ref={drag}>...</div>`,
    apiComplexity: '⭐⭐',
    boilerplate: '적음',
    recommendation: '✨ AIMS3 추천',
  },
]

export default function IndexPage() {
  return (
    <Page>
      <Header
        color={theme.primary}
        icon="🔬"
        title="DnD 추상화 패턴 비교"
        subtitle="4가지 DnD 인터페이스 방식을 비교합니다"
      />

      <Grid>
        {patterns.map((pattern) => (
          <Column key={pattern.path}>
            <Link to={pattern.path} style={{ textDecoration: 'none' }}>
              <Card style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: '0 0 8px 0', color: theme.primary }}>
                    {pattern.icon} {pattern.name}
                  </h3>
                  {pattern.recommendation && (
                    <span style={{
                      background: '#fef3c7',
                      color: '#92400e',
                      padding: '2px 8px',
                      borderRadius: 4,
                      fontSize: 11,
                      fontWeight: 'bold'
                    }}>
                      {pattern.recommendation}
                    </span>
                  )}
                </div>
                <p style={{ margin: '0 0 12px 0', color: '#666', fontSize: 14 }}>
                  {pattern.description}
                </p>

                <pre style={{
                  background: '#1e293b',
                  color: '#e2e8f0',
                  padding: 12,
                  borderRadius: 6,
                  fontSize: 11,
                  overflow: 'auto',
                  margin: '0 0 12px 0',
                  flex: 1,
                }}>
                  {pattern.codeExample}
                </pre>

                <div style={{ fontSize: 12, marginBottom: 8 }}>
                  <span style={{ color: '#666' }}>API 복잡도: </span>
                  <span>{pattern.apiComplexity}</span>
                  <span style={{ color: '#666', marginLeft: 16 }}>보일러플레이트: </span>
                  <span>{pattern.boilerplate}</span>
                </div>

                <div style={{ fontSize: 12 }}>
                  <div style={{ color: '#22c55e', marginBottom: 4 }}>
                    ✅ {pattern.pros.join(', ')}
                  </div>
                  <div style={{ color: '#ef4444' }}>
                    ❌ {pattern.cons.join(', ')}
                  </div>
                </div>
              </Card>
            </Link>
          </Column>
        ))}
      </Grid>

      <Footer>
        <strong>📊 비교 요약:</strong>
        <br />
        • <strong>Current</strong>: 기존 방식, 각 컴포넌트에서 DnD 로직 직접 구현
        <br />
        • <strong>Hook-based</strong>: Hook으로 캡슐화, spread로 적용
        <br />
        • <strong>Wrapper</strong>: 선언적, Render props 패턴
        <br />
        • <strong>Headless</strong>: ref 기반, MobX 통합 최적화 (AIMS3 추천)
      </Footer>
    </Page>
  )
}

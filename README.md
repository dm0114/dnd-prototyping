# DnD Prototype

AIMS3 프론트엔드용 공용 Drag & Drop 시스템 프로토타입

## 시나리오

| 우선순위 | 시나리오 | Drag Source | Drop Target |
|---------|---------|-------------|-------------|
| 🔴 HIGH | A | Email List | New Mail (EML 첨부) |
| 🔴 HIGH | B | Email Detail 첨부파일 | New Mail (파일 첨부) |
| 🟡 MEDIUM | C | Email Detail 첨부파일 | Order Panel (Cross-window) |
| ⚪ LOW | D | Order Panel 파일 | New Mail (Cross-window) |

## 구조

```
packages/
├── shared/           # DnD 공용 라이브러리
│   ├── src/
│   │   ├── types.ts           # Discriminated Union 타입
│   │   ├── useDndSource.ts    # Drag source hook
│   │   ├── useDndTarget.ts    # Drop target hook
│   │   ├── useCrossWindowDnd.ts  # BroadcastChannel hook
│   │   └── mocks/             # MSW handlers
│   └── package.json
│
├── email-app/        # 메인 윈도우 (port 3000)
│   └── src/components/
│       ├── EmailList.tsx      # Scenario A Source
│       ├── FileChip.tsx       # Scenario B, C Source
│       └── MailWrite.tsx      # Scenario A, B, D Target
│
└── order-panel/      # 팝업 윈도우 (port 3001)
    └── src/components/
        ├── FileSection.tsx    # Scenario C Target
        └── FileItem.tsx       # Scenario D Source
```

## Quick Start

```bash
# 1. 의존성 설치
cd ~/Desktop/dnd-prototype
pnpm install

# 2. 두 앱 동시 실행
pnpm dev

# 또는 개별 실행
pnpm dev:email    # http://localhost:3000
pnpm dev:order    # http://localhost:3001
```

## 테스트 방법

### Scenario A: Email List → New Mail (EML 첨부)
1. Email App에서 이메일 목록의 행 클릭 (Cmd/Ctrl+Click으로 다중 선택 가능)
2. 선택된 행을 New Mail 드롭존으로 드래그
3. EML 파일로 첨부됨 (Draft 이메일은 첨부 불가)

### Scenario B: Email Detail → New Mail (파일 첨부)
1. 이메일 선택 후 첨부파일 목록에서 파일 칩 클릭
2. 파일 칩을 New Mail 드롭존으로 드래그
3. 파일로 첨부됨

### Scenario C: Email Detail → Order Panel (Cross-window)
1. Email App에서 "Order Panel 열기" 버튼 클릭
2. Email App에서 첨부파일 칩 드래그 후 마우스 놓기
3. BroadcastChannel을 통해 Order Panel에 파일 전송됨

### Scenario D: Order Panel → New Mail (Cross-window)
1. Order Panel에서 파일 드래그 후 마우스 놓기
2. BroadcastChannel을 통해 Email App의 New Mail에 첨부됨

## 핵심 기술

### Discriminated Union (자동 타입 추론)

```typescript
// 타입 가드 함수 없이 자동 추론
const handleDrop = (data: DragData) => {
  if (data.type === 'EMAIL') {
    // data.items는 자동으로 EmailDragItem[]로 추론됨 ✅
    data.items.forEach(email => {
      email.emlUrl   // 접근 가능 ✅
      email.subject  // 접근 가능 ✅
    })
  } else {
    // data.items는 자동으로 FileDragItem[]로 추론됨 ✅
    data.items.forEach(file => {
      file.url   // 접근 가능 ✅
      file.size  // 접근 가능 ✅
    })
  }
}
```

### BroadcastChannel (Cross-window 통신)

HTML5 DnD는 같은 윈도우에서만 동작하므로, 팝업 간 통신에는 BroadcastChannel 사용:

```typescript
// Drag source에서 dragEnd 시 broadcast
const { broadcastDrop } = useCrossWindowDnd({ enabled: true })

// Drop target에서 수신
useCrossWindowDnd({
  enabled: true,
  onReceiveDrop: handleDrop,
})
```

## MSW (Mock Service Worker)

API 모킹으로 백엔드 없이 테스트 가능:

- `GET /api/emails` - 이메일 목록
- `GET /api/emails/:id/attachments` - 첨부파일 목록
- `GET /api/order/:orderId/files` - Order 파일 목록
- `POST /api/files/upload` - 파일 업로드

---

## ADR (Architecture Decision Records)

### ADR-001: Cross-Window 통신 아키텍처 선택

**상태**: Accepted
**날짜**: 2025-01-06

#### Context

AIMS3에서 이메일 앱 ↔ Order Panel 팝업 간 DnD 통신이 필요. 4가지 방식 검토:

| 방식 | Same-Origin Only | 구현 복잡도 | 브라우저 지원 |
|------|-----------------|------------|--------------|
| BroadcastChannel | ✅ Yes | 낮음 | Chrome, Firefox, Edge |
| postMessage | ❌ Cross-Origin 가능 | 중간 | 모든 브라우저 |
| SharedWorker | ✅ Yes | 높음 | Chrome, Firefox, Edge |
| localStorage | ✅ Yes | 낮음 | 모든 브라우저 |

#### Decision

**BroadcastChannel** 채택

- AIMS3는 same-origin 환경 → cross-origin 불필요
- 가장 간단한 API (`postMessage` / `onmessage`)
- 자동 broadcast (window reference 관리 불필요)
- localStorage보다 안정적 (storage event 제약 없음)

#### Consequences

- ✅ 간단한 구현
- ✅ 자동 브로드캐스트
- ❌ Safari 미지원 (iOS 15.4+는 지원)

---

### ADR-002: Hook vs Provider 패턴

**상태**: Accepted
**날짜**: 2025-01-06

#### Context

BroadcastChannel 통신을 컴포넌트에 제공하는 방식 결정 필요.

```
┌─────────────────────────────────────────────────────────────────────┐
│                    Hook 패턴 (현재)                                   │
├─────────────────────────────────────────────────────────────────────┤
│   App ─── useBroadcastChannel() ─── { broadcast }                  │
│    │                                      │                         │
│    ├── EmailList ◀──── onDragToExternal ──┘   (Props Drilling)     │
│    ├── FileChip ◀───── onDragToExternal ──┘                        │
│    └── MailWrite ◀──── onReceiveExternal ─┘                        │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    Provider 패턴                                     │
├─────────────────────────────────────────────────────────────────────┤
│   <BroadcastChannelProvider>  ◀── 단일 채널 인스턴스                 │
│       ├── EmailList ─── useBroadcastChannel()  (Context 직접 접근)  │
│       ├── FileChip ──── useBroadcastChannel()                      │
│       └── MailWrite ─── useBroadcastChannel()                      │
└─────────────────────────────────────────────────────────────────────┘
```

#### Analysis: Context 리렌더링 이슈

일반적으로 Context는 값 변경 시 구독 컴포넌트 전체 리렌더링 문제가 있음.
**그러나 BroadcastChannel Provider는 이 문제가 없음:**

```typescript
// Provider 내부 - 모든 값이 안정적(stable)
const broadcast = useCallback((data) => {
  channelRef.current?.postMessage(data)
}, [])  // 의존성 없음 → 참조 불변

const subscribe = useCallback((listener) => {
  listenersRef.current.add(listener)
  return () => listenersRef.current.delete(listener)
}, [])  // 의존성 없음 → 참조 불변

// Context value - useMemo로 안정화
const value = useMemo(() => ({ broadcast, subscribe }), [broadcast, subscribe])
// broadcast, subscribe가 안 바뀌므로 value도 안 바뀜!
```

| 요소 | 변경 여부 | 이유 |
|------|----------|------|
| `channelRef` | ❌ | useRef |
| `listenersRef` | ❌ | useRef |
| `broadcast` | ❌ | useCallback + 빈 deps |
| `subscribe` | ❌ | useCallback + 빈 deps |
| **Context value** | ❌ | useMemo + 불변 deps |

**결론: Context 값이 변경되지 않으므로 리렌더링 이슈 없음**

#### Decision

- **프로토타입**: Hook 패턴 유지 (검증 목적에 충분)
- **AIMS3 적용 시**: Provider 패턴 권장
  - Props drilling 제거
  - 단일 채널 인스턴스 보장
  - 리렌더링 이슈 없음 (위 분석 참조)

#### 선택 가이드

| 언제 Hook? | 언제 Provider? |
|-----------|---------------|
| 1-2 depth 컴포넌트 | 3+ depth 트리 |
| 프로토타입/PoC | 프로덕션 앱 |
| 명시적 흐름 선호 | DRY 원칙 중시 |
| 단일 사용처 | 여러 컴포넌트 공유 |

---

### ADR-003: AG Grid 외부 DnD 설정

**상태**: Accepted
**날짜**: 2025-01-06

#### Context

AG Grid에서 외부 Drop Target으로 드래그 시 동작하지 않는 문제 발생.

#### Problem

```typescript
// ❌ 동작 안 함 - 내부 row reordering용
{
  rowDrag: true
}
```

`rowDrag: true`는 AG Grid 내부에서 행 순서를 변경하는 용도.
외부 HTML5 Drop Target과 연동되지 않음.

#### Decision

```typescript
// ✅ 외부 HTML5 DnD 활성화
{
  dndSource: true,
  dndSourceOnRowDrag: (params) => {
    const dragData: DragData = { type: 'EMAIL', items, source: 'email-list' }

    // HTML5 DataTransfer에 데이터 설정
    params.dragEvent.dataTransfer?.setData(DRAG_DATA_KEY, JSON.stringify(dragData))

    // Cross-window 통신용 broadcast
    onDragToExternal?.(dragData)
  }
}
```

#### Key Points

- `dndSource: true` → 외부 HTML5 DnD 소스로 사용
- `dndSourceOnRowDrag` → DataTransfer 커스텀 데이터 설정
- 다중 선택 시 선택된 모든 행 데이터 포함

#### Consequences

- ✅ 외부 Drop Target과 연동 가능
- ✅ Custom drag data 설정 가능
- ✅ Cross-window broadcast 연동 가능

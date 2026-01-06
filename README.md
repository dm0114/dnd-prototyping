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

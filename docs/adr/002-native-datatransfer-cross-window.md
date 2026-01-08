# ADR-002: 순수 HTML5 dataTransfer로 크로스 윈도우 DnD 구현

## 상태
**Accepted** - ADR-001 결정을 대체함

## 날짜
2025-01-07

## 컨텍스트

ADR-001에서 크로스 윈도우 통신을 위해 BroadcastChannel을 선택했다.
그러나 실험 결과, **순수 HTML5 dataTransfer만으로도 크로스 윈도우 DnD가 가능**함을 발견했다.

### 발견 과정

1. `native-dnd-app` 실험 앱 생성
2. BroadcastChannel Provider 없이 순수 `dataTransfer.setData/getData`만 사용
3. **결과: 다른 창으로 드래그 앤 드롭 시 데이터 정상 전달됨!**

---

## HTML5 dataTransfer의 크로스 윈도우 동작

### 원리

```
┌─────────────────────────────────────────────────────────────┐
│  dataTransfer는 브라우저 레벨에서 관리됨                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Window A                         Window B                  │
│  ─────────                        ─────────                 │
│  dragstart:                                                 │
│  dataTransfer.setData(data)                                 │
│       │                                                     │
│       ▼                                                     │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              🌐 브라우저 (Native)                    │   │
│  │                                                     │   │
│  │   DataTransfer 객체 (OS/브라우저 레벨)               │   │
│  │   ┌─────────────────────────────────────────────┐  │   │
│  │   │ MIME type: "application/x-dnd-data"         │  │   │
│  │   │ payload: "{\"type\":\"EMAIL\", ...}"        │  │   │
│  │   └─────────────────────────────────────────────┘  │   │
│  │                                                     │   │
│  │   ✅ JavaScript 메모리가 아님                       │   │
│  │   ✅ 같은 브라우저 내 모든 창에서 접근 가능          │   │
│  │   ✅ 같은 origin이면 getData() 허용                 │   │
│  └─────────────────────────────────────────────────────┘   │
│                                              │              │
│                                              ▼              │
│                                         drop:               │
│                                         dataTransfer.getData()
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 보안 모델

| 시나리오 | 결과 |
|----------|------|
| 같은 origin (localhost:3005 → localhost:3005) | ✅ 허용 |
| 다른 port (localhost:3005 → localhost:3006) | ❌ 차단 |
| 다른 도메인 (a.com → b.com) | ❌ 차단 |

### Protected Mode

| 이벤트 | 데이터 접근 | 이유 |
|--------|-------------|------|
| `dragstart` | ✅ setData 가능 | 드래그 시작 시점 |
| `drag`, `dragenter`, `dragover` | ❌ 읽기 불가 | **Protected Mode** (보안) |
| `drop` | ✅ getData 가능 | 사용자가 명시적으로 드롭 |

> Protected Mode 이유: 드래그가 지나가는 모든 요소에서 데이터를 "엿듣는" 것을 방지

---

## 코드 비교

### Before: BroadcastChannel 사용

```typescript
// EmailList - Drag Source
const { broadcast } = useBroadcastChannel()

const handleDragStart = (e: DragEvent) => {
  e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(data))
}

const handleDragEnd = () => {
  broadcast(data)  // 📡 별도 통신
}

// MailWrite - Drop Target
useBroadcastChannelSubscribe(handleDrop)  // 📡 구독 필요

const onDropEvent = (e: DragEvent) => {
  const data = e.dataTransfer.getData(DRAG_DATA_KEY)
  handleDrop(JSON.parse(data))
}
```

**문제점:**
- Provider 레이어 필요 (70줄)
- `broadcast()` + `subscribe()` 양쪽에서 호출
- 같은 창/다른 창 두 경로 처리

### After: 순수 dataTransfer

```typescript
// EmailList - Drag Source
const handleDragStart = (e: DragEvent) => {
  e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(data))
  // ✅ 끝! broadcast 불필요
}

// MailWrite - Drop Target
const onDropEvent = (e: DragEvent) => {
  const data = e.dataTransfer.getData(DRAG_DATA_KEY)
  handleDrop(JSON.parse(data))
  // ✅ 끝! subscribe 불필요
}
```

**장점:**
- **Provider 레이어 0줄** (없음!)
- 하나의 경로만 처리 (dataTransfer)
- 같은 창/다른 창 구분 불필요

---

## 비교 요약

| 항목 | BroadcastChannel 방식 | 순수 dataTransfer |
|------|----------------------|-------------------|
| **Provider 코드** | 70줄 | **0줄** |
| **Drag Source** | setData + broadcast | **setData만** |
| **Drop Target** | subscribe + onDrop | **onDrop만** |
| **경로 수** | 2개 (같은 창/다른 창) | **1개** |
| **상태 관리** | Context + Ref | **없음** |
| **의존성** | Provider 필수 | **없음** |
| **테스트 용이성** | Mock 필요 | **네이티브 동작** |

---

## 결정

### 주 선택: **순수 HTML5 dataTransfer**

#### 이유

1. **Provider 레이어 제거**
   - 70줄의 Provider 코드 불필요
   - Context, Ref 상태 관리 불필요
   - 컴포넌트가 Provider에 의존하지 않음

2. **단일 데이터 경로**
   - 같은 창이든 다른 창이든 동일한 코드
   - `dataTransfer.setData()` → `dataTransfer.getData()` 하나의 흐름

3. **테스트 용이성**
   - Mock Provider 불필요
   - 브라우저 네이티브 동작 그대로 테스트

4. **라이브러리 호환성**
   - Atlassian pragmatic-drag-and-drop과 동일한 접근
   - Trello, Jira, Confluence에서 사용 중인 검증된 방식

### 폴백: **BroadcastChannel**

#### 필요한 경우
1. 드래그 **중** 다른 창에 상태 알림 (예: "지금 드래그 중" 표시)
2. `drop` 이벤트 외 시점에 데이터 전달 필요
3. DnD 외 일반 탭 간 메시징

```typescript
// 드래그 중 상태 공유가 필요한 경우만 BroadcastChannel 사용
const channel = new BroadcastChannel('dnd-status')

const handleDragStart = () => {
  channel.postMessage({ status: 'dragging', itemId: '123' })
}

const handleDragEnd = () => {
  channel.postMessage({ status: 'idle' })
}
```

---

## 결과

### 구현 변경

1. **기본 DnD**: 순수 dataTransfer만 사용
2. **BroadcastChannelProvider**: 드래그 중 상태 공유가 필요한 경우만 선택적 사용
3. **postMessage**: 폴백 유지 (cross-origin, iframe 필요 시)

### 제거 가능

- `useBroadcastChannel()` Hook (DnD용)
- `useBroadcastChannelSubscribe()` Hook
- 대부분의 Provider 로직

### 권장 인터페이스

```typescript
// Drag Source
const handleDragStart = (e: DragEvent) => {
  e.dataTransfer.setData('application/x-dnd-data', JSON.stringify(data))
  e.dataTransfer.effectAllowed = 'copy'
}

// Drop Target
const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  const rawData = e.dataTransfer.getData('application/x-dnd-data')
  if (rawData) {
    const data = JSON.parse(rawData)
    // 처리
  }
}
```

---

## 왜 이걸 몰랐나?

| 이유 | 설명 |
|------|------|
| **react-dnd** | 크로스 윈도우 미지원 (GitHub Issue #3407) |
| **@dnd-kit** | HTML5 DnD API 자체를 안 씀 |
| **Protected Mode 오해** | 드래그 중 못 읽어서 "안 되는 줄" 착각 |
| **문서 부족** | 크로스 윈도우 예제가 거의 없음 |

---

## 참고

### 실험 앱
- `packages/native-dnd-app` - 순수 dataTransfer 실험

### 관련 라이브러리
- [Atlassian pragmatic-drag-and-drop](https://github.com/atlassian/pragmatic-drag-and-drop) - 동일 접근법 사용

### 관련 문서
- [web.dev: DataTransfer API](https://web.dev/articles/datatransfer)
- [MDN: DataTransfer](https://developer.mozilla.org/en-US/docs/Web/API/DataTransfer)
- [HTML5 Spec: Drag and Drop](https://html.spec.whatwg.org/multipage/dnd.html)

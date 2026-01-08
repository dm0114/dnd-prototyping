# ADR-001: 크로스 윈도우 통신 기술 선택

## 상태
**Accepted**

## 날짜
2025-01-07

## 컨텍스트

AIMS3에서 여러 브라우저 탭/창 간에 드래그 앤 드롭 데이터를 전달해야 한다.
예: 이메일 목록 탭에서 메일 작성 탭으로 파일 드래그

### 고려한 선택지

| 기술 | 본래 목적 |
|------|----------|
| **BroadcastChannel** | 탭 간 메시징 (이게 본업) |
| **postMessage** | 보안 경계 간 통신 (iframe, cross-origin) |
| ~~localStorage~~ | 데이터 영속 저장 (통신은 부산물) - **제외** |
| ~~SharedWorker~~ | 공유 백그라운드 연산 - **제외** |

> localStorage와 SharedWorker는 본래 목적이 통신이 아니므로 고려 대상에서 제외함.

---

## 선택지 분석

### 1. BroadcastChannel

```typescript
// 사용법
const channel = new BroadcastChannel('dnd-channel')
channel.postMessage(data)       // 보내기
channel.onmessage = (e) => {}   // 받기
channel.close()                 // 정리
```

#### 동작 원리
```
Window A ──┐
Window B ──┼──► BroadcastChannel "dnd-channel" (브라우저 내부)
Window C ──┘
           │
           └── A가 postMessage() → B, C만 수신 (A는 못 받음)
```

#### 장점
- **API 최소화**: 채널 이름만으로 연결, 3줄이면 끝
- **자동 구독 관리**: 탭 닫히면 자동 연결 해제
- **구조화 데이터 지원**: Structured Clone으로 객체 직접 전송
- **동기화 이슈 없음**: 각 탭이 독립적으로 수신

#### 단점
- **자기 자신 수신 불가**: 같은 탭 내 구독자에게 별도 전달 필요
- **Same-Origin 제약**: 다른 origin/포트 간 통신 불가
- **연결 상태 확인 불가**: 수신자 존재 여부 알 수 없음
- **브라우저 지원**: Safari 15.4+ (2022.03), IE 미지원

#### 자기 자신 수신 해결
```typescript
const broadcast = (data: DragData) => {
  channel.postMessage(data)                    // 다른 탭에 전송
  subscribers.forEach(fn => fn(data))          // 같은 탭 구독자에게 직접 전달
}
```

---

### 2. postMessage (현재 사용 중)

```typescript
// 사용법
window.opener?.postMessage(data, origin)       // 부모 창에 전송
childWindow.postMessage(data, origin)          // 자식 창에 전송
window.addEventListener('message', handler)    // 수신
```

#### 동작 원리
```
Window A (opener)
    │ window.open()
    ▼
Window B (child)
    │ window.opener.postMessage()
    ▼
Window A receives
```

#### 장점
- **Cross-Origin 가능**: origin 명시 시 다른 도메인과 통신 가능
- **iframe 통신 지원**: 임베딩된 컨텐츠와 통신 가능
- **모든 브라우저 지원**: IE 포함 완전 호환
- **origin 검증**: 보안 경계 명확

#### 단점
- **창 참조 관리 필요**: opener, child 관계 추적해야 함
- **단방향 설계**: 양방향은 양쪽에서 각각 구현 필요
- **닫힌 창 처리**: `window.closed` 체크 로직 필요
- **N:N 통신 복잡**: 여러 창 간 브로드캐스트 직접 구현 필요

#### 창 관리 복잡도
```typescript
const [childWindows, setChildWindows] = useState<Window[]>([])

const broadcast = (data: DragData) => {
  // 부모에게
  if (window.opener && !window.opener.closed) {
    window.opener.postMessage(data, origin)
  }

  // 자식들에게 (닫힌 창 필터링)
  childWindows.forEach(win => {
    if (!win.closed) {
      win.postMessage(data, origin)
    }
  })

  // 닫힌 창 정리
  setChildWindows(prev => prev.filter(w => !w.closed))
}
```

---

## 실제 구현 코드 비교

### 인터페이스

```typescript
// BroadcastChannel - 단순
interface BroadcastChannelContextValue {
  broadcast: (data: DragData) => void
  subscribe: (listener: Subscriber) => Unsubscribe
}

// postMessage - 추가 책임 (창 관리)
interface PostMessageContextValue {
  broadcast: (data: DragData) => void
  subscribe: (listener: Subscriber) => Unsubscribe
  openPopup: (type: string) => void   // 창 열기 책임
  isChild: boolean                    // 자신이 팝업인지 여부
}
```

### 초기화

```typescript
// BroadcastChannel - 3줄
useEffect(() => {
  channelRef.current = new BroadcastChannel(channelName)
  channelRef.current.onmessage = (event) => { /* 처리 */ }
  return () => channelRef.current?.close()
}, [channelName])

// postMessage - 상태 관리 + 이벤트 리스너
const childWindowsRef = useRef<Map<string, Window>>(new Map())
const [isChild] = useState(() => window.opener !== null)

useEffect(() => {
  window.addEventListener('message', handleMessage)
  return () => window.removeEventListener('message', handleMessage)
}, [])
```

### broadcast 함수

```typescript
// BroadcastChannel - 7줄
const broadcast = useCallback((data: DragData) => {
  if (!channelRef.current) return
  const message = { type: DndMessageType.DROP, payload: data }
  channelRef.current.postMessage(message)
}, [])

// postMessage - 15줄 (부모/자식 분기 + 닫힌 창 체크)
const broadcast = useCallback((data: DragData) => {
  const message = { type: MESSAGE_TYPE, payload: data }

  if (isChild && window.opener) {
    window.opener.postMessage(message, '*')
  } else {
    childWindowsRef.current.forEach((popup) => {
      if (!popup.closed) {
        popup.postMessage(message, '*')
      }
    })
  }
}, [isChild])
```

### 코드량 비교

| 항목 | BroadcastChannel | postMessage |
|------|------------------|-------------|
| **Provider 총 줄수** | 70줄 | 81줄 |
| **상태 관리** | 2개 | 3개 |
| **broadcast 함수** | 7줄 | 15줄 |
| **추가 함수** | 없음 | openPopup (16줄) |
| **조건 분기** | 없음 | isChild 분기 |

### 탭 관계 모델

```
┌─────────────────────────────────────────────────────────────┐
│                   BroadcastChannel                          │
│                                                             │
│   Tab A ──┐                                                 │
│   Tab B ──┼──► Channel "dnd" ◄── 브라우저가 관리            │
│   Tab C ──┘                                                 │
│                                                             │
│   • 모든 탭이 동등 (peer)                                   │
│   • 연결 관리 불필요                                        │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     postMessage                             │
│                                                             │
│   Parent ──┬── window.open() ──► Child A                    │
│            └── window.open() ──► Child B                    │
│                                                             │
│   • 계층적 관계 (parent/child)                              │
│   • 개발자가 참조 관리                                      │
│   • 닫힌 창 체크 필요                                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 비교 요약

| 기준 | BroadcastChannel | postMessage |
|------|------------------|-------------|
| **본래 목적** | 탭 간 메시징 | 보안 경계 통신 |
| **연결 방식** | 채널 이름만 | 창 참조 필요 |
| **코드량** | 적음 | 많음 (창 관리) |
| **Cross-Origin** | ❌ | ✅ |
| **iframe** | ❌ | ✅ |
| **브라우저 지원** | Safari 15.4+ | 전체 |
| **N:N 브로드캐스트** | 기본 지원 | 직접 구현 |

---

## 결정

### 주 선택: **BroadcastChannel**

#### 이유
1. **AIMS3 요구사항에 정확히 부합**
   - 같은 origin 내 탭 간 통신만 필요
   - Cross-Origin, iframe 통신 불필요

2. **코드 단순화**
   - 창 참조 관리 불필요
   - 3줄로 통신 구현 가능

3. **브라우저 지원 충분**
   - Safari 15.4+ (2022.03) 이후 전체 지원
   - IE 지원 불필요 (AIMS3 지원 범위 외)

4. **본래 목적에 맞는 사용**
   - "탭 간 메시징"이 정확히 우리 유스케이스

### 폴백: **postMessage**

#### 유지 이유
1. 현재 사용 중인 코드 존재
2. 구형 Safari 지원이 필요한 경우 대비
3. 향후 iframe 통신 필요 시 활용 가능

```typescript
// 폴백 패턴
const createChannel = () => {
  if ('BroadcastChannel' in window) {
    return new BroadcastChannelAdapter()
  }
  return new PostMessageAdapter()
}
```

---

## 결과

### 구현할 것
1. `BroadcastChannelProvider` - 주 통신 Provider
2. 같은 탭 내 구독자 직접 전달 로직 포함

### 제거할 것 (실험 앱에서)
- `localStorage` 기반 통신 (저장소 오염, 본래 목적 아님)
- `SharedWorker` 기반 통신 (Safari 미지원, 과도한 복잡도)

### 유지할 것
- `postMessage` 기반 통신 (폴백용, 현재 사용 중)

---

## 참고

### BroadcastChannel 지원 현황 (2025년 기준)
- Chrome 54+ (2016.10)
- Firefox 38+ (2015.05)
- Edge 79+ (2020.01)
- Safari 15.4+ (2022.03)
- iOS Safari 15.4+ (2022.03)

### 관련 문서
- [MDN: BroadcastChannel](https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel)
- [MDN: postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)

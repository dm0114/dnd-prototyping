# Cross-Window Drag and Drop 아키텍처

> Popup ↔ 부모창 간 Drag and Drop 구현을 위한 아키텍처 설계 과정과 최종 결정

## 목차

- [1. 문제 정의](#1-문제-정의)
- [2. 문제 해결 과정](#2-문제-해결-과정)
- [3. 최종 아키텍처](#3-최종-아키텍처)
- [4. 사용 가이드](#4-사용-가이드)
- [5. 타입 시스템](#5-타입-시스템)
- [부록](#부록)

---

## 1. 문제 정의

### 1.1 DnD의 구성요소

```
┌────────────────────────────────────────────────────────────────┐
│                    Drag and Drop 시스템                          │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│   Drag Source              Data Transfer           Drop Target │
│   ───────────              ─────────────           ─────────── │
│   • 드래그 시작점            • 전달할 데이터            • 드롭 수신 점   │
│   • EmailList             • type + payload       • MailWrite   │ 
│   • FileChip              • MIME type 기반        • OrderPanel  │
│                                                                │
│   dragstart ──────────────► setData() ──────────► drop         │
│                             getData()                          │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### 1.2 Popup 간 통신 문제

여러 브라우저 창(Popup) 간에 데이터를 드래그해야 한다.

```
┌──────────────────┐                    ┌──────────────────┐
│   이메일 목록       │    Drag & Drop     │   메일 작성        │
│   (Popup A)      │ ─────────────────► │   (Popup B)      │
│                  │                    │                  │
│   📧 📧 📧        │                    │   📎 첨부 영역     │
└──────────────────┘                    └──────────────────┘

문제: JavaScript 메모리는 창 간 공유되지 않음
     → 별도 통신 메커니즘 필요?
```

### 1.3 시나리오

| 우선순위 | 시나리오 | Drag Source | Drop Target |
|---------|---------|-------------|-------------|
| 🔴 HIGH | A | Email List | New Mail (EML 첨부) |
| 🔴 HIGH | B | Email Detail 첨부파일 | New Mail (파일 첨부) |
| 🟡 MEDIUM | C | Email Detail 첨부파일 | Order Panel (Cross-window) |
| ⚪ LOW | D | Order Panel 파일 | New Mail (Cross-window) |

---

## 2. 문제 해결 과정

### 2.1 첫 번째 시도: 탭 간 통신 기술 선택

**고려한 선택지**

| 기술 | 본래 목적 | 결과 |
|------|----------|------|
| BroadcastChannel | 탭 간 메시징 | ✅ 선택 |
| postMessage | 보안 경계 간 통신 | 폴백용 유지 |
| localStorage | 데이터 영속 저장 | ❌ 제외 |
| SharedWorker | 공유 백그라운드 연산 | ❌ 제외 |

**BroadcastChannel 선택 이유**
- 채널 이름만으로 연결, 창 참조 관리 불필요
- Same-origin 내 모든 탭에서 수신 가능
- 탭 닫히면 자동 연결 해제

```typescript
// BroadcastChannel 사용법
const channel = new BroadcastChannel('dnd-channel')
channel.postMessage(data)       // 보내기
channel.onmessage = (e) => {}   // 받기
```

**앱별 분리 실험**

구조적 차이를 확인하기 위해 BroadcastChannel과 postMessage를 각각 별도 앱으로 구현해봤다:

```
packages/
├── broadcast-channel-app/    # BroadcastChannel 방식
└── post-message-app/         # postMessage 방식
```

**결과: 구조적 차이는 유의미하지 않음**
- 두 방식 모두 Provider + 구독 훅 패턴 필요
- 코드량 차이 미미 (BroadcastChannel이 약간 적음)
- 핵심 문제는 통신 기술이 아니라 **"통신 레이어 자체가 필요한가?"** 였음

**문제: 통신 레이어가 DnD와 분리됨**

```typescript
// Drag Source - 두 가지 경로로 데이터 전달
const handleDragStart = (e: DragEvent) => {
  e.dataTransfer.setData(MIME_TYPE, JSON.stringify(data))  // 1. 같은 창용
}
const handleDragEnd = () => {
  broadcast(data)  // 2. 다른 창용 (BroadcastChannel)
}

// Drop Target - 두 가지 경로로 수신
const handleDrop = (e: DragEvent) => {
  const data = e.dataTransfer.getData(MIME_TYPE)  // 1. 같은 창에서 온 경우
}
useBroadcastChannelSubscribe(handleDrop)  // 2. 다른 창에서 온 경우
```

**복잡도 증가:**
- Provider 레이어 70줄 필요
- 같은 창 / 다른 창 두 경로 분기 처리
- 구독 훅 관리 필요
- 드래그 **종료 시점**에 broadcast → 드롭 전에 데이터 전달 불가

### 2.2 의문: 구독 훅을 제거할 수 없을까?

BroadcastChannel 구독 훅이 복잡해서 제거를 고려하던 중, 근본적인 질문이 떠올랐다:

> "잠깐, `dataTransfer`는 정말 같은 창에서만 동작하는 걸까?"

**실험:** `native-dnd-app` 프로젝트 생성 → BroadcastChannel 없이 순수 dataTransfer만 사용

```typescript
// 순수 dataTransfer만 사용
const handleDragStart = (e: DragEvent) => {
  e.dataTransfer.setData(MIME_TYPE, JSON.stringify(data))
}

// 다른 창에서 드롭 시도...
const handleDrop = (e: DragEvent) => {
  const data = e.dataTransfer.getData(MIME_TYPE)
  console.log(data)  // 🎉 데이터가 온다!
}
```

**결과: 다른 창에서도 데이터 수신 성공!**

### 2.3 핵심 발견: BroadcastChannel이 필요 없다

**순수 HTML5 dataTransfer만으로 크로스 윈도우 DnD가 가능**함을 발견했다.

```
┌─────────────────────────────────────────────────────────────┐
│  dataTransfer는 브라우저/OS 레벨에서 관리됨                   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Window A                         Window B                  │
│  ─────────                        ─────────                 │
│  dragstart:                                                 │
│  dataTransfer.setData(data)                                 │
│       │                                                     │
│       ▼                                                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              🌐 브라우저 / OS 레벨                       │   │
│  │                                                      │   │
│  │   DataTransfer 객체                                   │   │
│  │   ┌─────────────────────────────────────────────┐    │   │
│  │   │ MIME type: "application/x-dnd-email"        │    │   │
│  │   │ payload: "{\"type\":\"EMAIL\", ...}"        │    │   │
│  │   └─────────────────────────────────────────────┘    │   │
│  │                                                      │   │
│  │   ✅ JavaScript 메모리가 아님                            │   │
│  │   ✅ 같은 브라우저 내 모든 창에서 접근 가능                   │   │
│  │   ✅ 같은 origin이면 getData() 허용                      │   │
│  └──────────────────────────────────────────────────────┘   │
│                                              │              │
│                                              ▼              │
│                                         drop:               │
│                                         dataTransfer.getData()
└─────────────────────────────────────────────────────────────┘
```

**보안 모델 (Protected Mode)**

| 이벤트 | 데이터 접근 | 이유 |
|--------|-------------|------|
| `dragstart` | ✅ setData 가능 | 드래그 시작 시점 |
| `drag`, `dragenter`, `dragover` | ❌ 읽기 불가 | 보안 (엿듣기 방지) |
| `drop` | ✅ getData 가능 | 사용자가 명시적으로 드롭 |

**Before vs After**

```typescript
// ❌ Before: BroadcastChannel 사용 (Provider 70줄)
const { broadcast } = useBroadcastChannel()
const handleDragEnd = () => { broadcast(data) }  // 별도 통신
useBroadcastChannelSubscribe(handleDrop)         // 구독 필요

// ✅ After: 순수 dataTransfer (Provider 0줄!)
const handleDragStart = (e: DragEvent) => {
  e.dataTransfer.setData(MIME_TYPE, JSON.stringify(data))
}
const handleDrop = (e: DragEvent) => {
  const data = JSON.parse(e.dataTransfer.getData(MIME_TYPE))
}
```

### 2.4 DnD 흐름 파악 문제

```
질문: "이메일은 어디서 어디로 드롭 가능하지?"
답변: 전체 코드를 검색해야 함 ❌
```

**해결: 타입과 흐름 중앙화 (Registry 패턴)**

```typescript
// 타입과 흐름을 한 곳에서 관리
export const DragTypes = {
  EMAIL: 'application/x-dnd-email',
  FILE: 'application/x-dnd-file',
} as const

export const DND_FLOWS = {
  [DragTypes.EMAIL]: {
    sources: ['EmailList'] as const,
    targets: ['MailWrite'] as const,
  },
}
```

**효과**
- "이메일은 어디로 드롭 가능?" → `DND_FLOWS[DragTypes.EMAIL].targets` 확인
- 새 DnD 타입 추가 시 한 곳만 수정
- 타입 시스템과 연동하여 컴파일 타임에 잘못된 드롭 감지

### 2.5 다양한 환경에서의 DnD 문제

**문제 1: 반복되는 보일러플레이트**
```typescript
// 매번 작성해야 하는 40줄의 이벤트 핸들러
const [isOver, setIsOver] = useState(false)
const dropCountRef = useRef(0)
const handleDragEnter = (e) => { ... }  // 10줄
const handleDragOver = (e) => { ... }   // 5줄
const handleDragLeave = (e) => { ... }  // 8줄 (dropCount 관리)
const handleDrop = (e) => { ... }       // 20줄
```

**문제 2: MobX 클래스에서 Hook 사용 불가**
```typescript
// ❌ 불가능
class MailWriteModel {
  constructor() {
    // Hook은 React 컴포넌트/커스텀 훅에서만 사용 가능
    const { isDragOver } = useDroppable(...)  // Error!
  }
}
```

**문제 3: ag-grid 콜백에서 Hook 사용 불가**
```typescript
// ag-grid의 dndSourceOnRowDrag는 순수 콜백
const columnDefs: ColDef[] = [
  {
    dndSource: true,
    dndSourceOnRowDrag: (params) => {
      // ❌ Hook 사용 불가 - 이건 React 컴포넌트가 아님
      const { props } = useDraggable(...)  // Error!

      // 직접 dataTransfer 조작해야 함
      params.dragEvent.dataTransfer.setData(...)
    }
  }
]
```

**해결: Core + Wrapper 패턴**

```
createDropTarget / createDragSource  ← Core (순수 함수, 상태 없음)
        ↓
   ┌────┴────┬────────────┐
useDrop    DropModel    ag-grid   ← Wrapper (각자 상태 관리)
useDrag    DragModel    Handler
```

| 환경 | 문제 | Wrapper |
|------|------|---------|
| React 컴포넌트 | 보일러플레이트 | `useDraggable`, `useDroppable` |
| MobX 클래스 | Hook 사용 불가 | `DragModel`, `DropModel` |
| ag-grid 콜백 | Hook 사용 불가 | `createAgGridDragHandler` |

- **Core**: 순수 함수, props 객체 생성, 보일러플레이트 캡슐화
- **Wrapper**: 각 환경에 맞게 상태 관리 (Hook/MobX/ag-grid)

> ⚠️ **논의 필요**: ag-grid Handler는 Wrapper와 추상화 수준이 다름.
> `createDragSource`가 아닌 `setDragData`만 사용하며, 상태 관리 없음.
> → Helper로 분리할지 검토 필요. 상세: [ADR-004](./docs/adr/004-core-wrapper-dnd-pattern.md)

**왜 Hook/Model 이중화가 아닌가?**

처음에는 Hook과 MobX Model을 각각 구현하는 방식(ADR-003)을 고려했다:

```typescript
// ❌ 이중화 방식: 같은 로직을 두 곳에서 구현
// hooks/useDroppable.ts
const handleDragEnter = (e) => { dropCount++; setIsOver(true); ... }

// models/DroppableModel.ts
onDragEnter = (e) => { this.dropCount++; this.isOver = true; ... }
```

**문제**: 버그 수정이나 기능 추가 시 두 곳을 모두 수정해야 함

```typescript
// ✅ Core + Wrapper: 로직은 Core에 한 번만
// core.ts - 순수 함수
export function createDropTarget(accept, callbacks) { ... }

// hooks.ts - 상태만 관리
const props = createDropTarget(accept, { onEnter: () => setIsOver(true), ... })

// models.ts - 상태만 관리
get props() { return createDropTarget(this.accept, { onEnter: () => { this.isOver = true }, ... }) }
```

| 항목 | Hook/Model 이중화 | Core + Wrapper |
|------|------------------|----------------|
| 로직 위치 | 2곳 (각각 구현) | **1곳 (Core)** |
| 버그 수정 | 2곳 수정 | **1곳 수정** |
| 코드량 | 많음 | **적음** |

---

## 3. 최종 아키텍처

> 2장에서 발견한 해결책들의 최종 구조. 상세 설명은 각 섹션 참조.

### 파일 구조

`packages/core-wrapper-dnd-app/src/dnd/`

```
📁 dnd/
├── types.ts              # DragTypes, DropEvent, DND_FLOWS
├── core.ts               # createDragSource, createDropTarget, setDragData
├── wrappers/
│   ├── hooks.ts          # useDraggable, useDroppable, useDndMonitor
│   ├── models.ts         # DragModel, DropModel
│   ├── aggrid.ts         # createAgGridDragHandler (Helper)
│   └── index.ts
└── index.ts
```

### 참조

- **Native Drag API**: [2.3 핵심 발견](#23-핵심-발견-broadcastchannel이-필요-없다)
- **Registry 패턴**: [2.4 DnD 흐름 파악 문제](#24-dnd-흐름-파악-문제)
- **Core + Wrapper**: [2.5 다양한 환경에서의 DnD 문제](#25-다양한-환경에서의-dnd-문제)

---

## 4. 사용 가이드

### 4.1 React Hook (함수형 컴포넌트)

```typescript
import { useDraggable, useDroppable, DragTypes } from '../dnd'

// Drag Source
function FileChip({ file }: { file: FileItem }) {
  const { isDragging, props } = useDraggable(
    DragTypes.FILE,
    () => ({ id: file.id, fileName: file.name })
  )

  return (
    <div {...props} style={{ opacity: isDragging ? 0.5 : 1 }}>
      📄 {file.name}
    </div>
  )
}

// Drop Target
function MailWrite() {
  const handleDrop = useCallback((event: DropEvent, source: DropSource) => {
    if (event.type === DragTypes.FILE) {
      console.log('File dropped:', event.data.fileName)  // 자동 추론 ✅
    }
  }, [])

  const { isDragOver, activeType, props } = useDroppable(
    [DragTypes.FILE, DragTypes.EMAIL],
    handleDrop
  )

  return (
    <div {...props} style={{ background: isDragOver ? '#eff6ff' : 'white' }}>
      {isDragOver && `${activeType} 드롭 가능`}
    </div>
  )
}
```

### 4.2 MobX Model (클래스 기반)

```typescript
import { DragModel, DropModel, DragTypes } from '../dnd'
import { makeAutoObservable } from 'mobx'

class FileChipModel {
  constructor(private file: FileItem) {
    makeAutoObservable(this)
  }

  // DragModel 조합
  drag = new DragModel(DragTypes.FILE, () => ({
    id: this.file.id,
    fileName: this.file.name,
  }))
}

class MailWriteModel {
  attachments: AttachedFile[] = []

  constructor() {
    makeAutoObservable(this)
  }

  // DropModel 조합
  drop = new DropModel(
    [DragTypes.FILE, DragTypes.EMAIL],
    this.handleDrop
  )

  handleDrop = (event: DropEvent, source: DropSource) => {
    if (event.type === DragTypes.FILE) {
      this.attachments.push({
        id: event.data.id,
        name: event.data.fileName,
        source,
      })
    }
  }
}

// Component
const MailWrite = observer(() => {
  const model = useMailWriteModel()

  return (
    <div {...model.drop.props}>
      {model.drop.isDragOver && '📥 드롭 가능!'}
      {model.drop.activeType === DragTypes.EMAIL && '📧 이메일'}
    </div>
  )
})
```

### 4.3 ag-grid

ag-grid의 `dndSourceOnRowDrag` 콜백에서는 Hook 사용이 불가능하다.
`createAgGridDragHandler`를 사용한다.

```typescript
import { createAgGridDragHandler, DragTypes } from '../dnd'

function useEmailList() {
  const [selectedEmails, setSelectedEmails] = useState<Email[]>([])

  // ag-grid용 드래그 핸들러
  const handleDndSourceRowDrag = useMemo(
    () => createAgGridDragHandler(
      DragTypes.EMAIL,
      (emails: Email[]) => ({
        emails: emails.map(e => ({
          id: e.no_eskey,
          subject: e.dc_subject,
          sender: e.dc_from,
          emlUrl: e.eml_url,
        }))
      }),
      () => selectedEmails.length > 0 ? selectedEmails : null
    ),
    [selectedEmails]
  )

  const columnDefs: ColDef<Email>[] = [
    {
      headerName: '',
      width: 50,
      dndSource: true,
      dndSourceOnRowDrag: handleDndSourceRowDrag,  // 여기서 사용
    },
    // ...
  ]
}
```

### 4.4 useDndMonitor (디버깅/전역 감시)

```typescript
import { useDndMonitor } from '../dnd'

function App() {
  useDndMonitor({
    onDragStart: (types) => {
      console.log('드래그 시작:', types)
    },
    onDrop: () => {
      console.log('드롭 완료')
    },
  })

  return <>{/* ... */}</>
}
```

---

## 5. 타입 시스템

### 5.1 Discriminated Union

```typescript
// types.ts

export const DragTypes = {
  EMAIL: 'application/x-dnd-email',
  FILE: 'application/x-dnd-file',
} as const

export type DragType = typeof DragTypes[keyof typeof DragTypes]

// Discriminated Union - type 분기 시 data 자동 추론
export type DropEvent =
  | {
      type: typeof DragTypes.EMAIL
      data: { emails: EmailItem[] }
    }
  | {
      type: typeof DragTypes.FILE
      data: { id: string; fileName: string; size: number; url: string }
    }

// 타입 헬퍼
export type DropEventOf<T extends DragType> = Extract<DropEvent, { type: T }>
```

**자동 타입 추론**

```typescript
function handleDrop(event: DropEvent) {
  if (event.type === DragTypes.EMAIL) {
    // event.data.emails 자동 추론 ✅
    event.data.emails.forEach(e => console.log(e.subject))
  } else if (event.type === DragTypes.FILE) {
    // event.data.fileName 자동 추론 ✅
    console.log(event.data.fileName)
  }
}
```

### 5.2 DND_FLOWS (흐름 문서화)

```typescript
export const DND_FLOWS = {
  [DragTypes.EMAIL]: {
    sources: ['EmailList'] as const,
    targets: ['MailWrite'] as const,
  },
  [DragTypes.FILE]: {
    sources: ['FileChip', 'OrderPanel'] as const,
    targets: ['MailWrite', 'OrderPanel'] as const,
  },
} as const
```

**용도**: 코드 문서화 (런타임 검증 없음, 타입 시스템으로 충분)

```
질문: "이메일은 어디로 드롭 가능하지?"
답변: DND_FLOWS[DragTypes.EMAIL].targets → ['MailWrite']
```

### 5.3 타입 시스템 비교

| 항목 | Index Signature (Map) | Discriminated Union |
|------|----------------------|---------------------|
| 타입 정의 | `{ [key: string]: T }` | Union Type |
| 타입 추론 | 수동 캐스팅 필요 | **자동 추론** ✅ |
| 확장성 | Map에 추가 | Union에 추가 |

```typescript
// ❌ Index Signature: 수동 캐스팅 필요
const emailData = data as DndData<typeof DND_TYPES.EMAIL>
emailData.emails  // 캐스팅 후에야 접근

// ✅ Discriminated Union: 자동 추론
if (event.type === DragTypes.EMAIL) {
  event.data.emails  // 자동 추론!
}
```

---

## 부록

### A. 브라우저 지원

| 기능  | Chrome | Firefox | Safari | Edge |
|------|--------|---------|--------|------|
| DataTransfer API | ✅ | ✅ | ✅ | ✅ |
| 커스텀 MIME        | ✅ | ✅ | ✅ | ✅ |
| Cross-window DnD | ✅ | ✅ | ✅ | ✅ |

**제한사항**
- 모바일/터치 디바이스 미지원 (Native Drag API 한계)
- 커스텀 MIME은 같은 origin 웹앱 내에서만 동작

### B. Quick Start

```bash
# 의존성 설치
cd ~/Desktop/dnd-prototype
pnpm install

# 개발 서버 실행
pnpm dev
```

### C. 참고 자료

- [web.dev: DataTransfer API](https://web.dev/articles/datatransfer)
- [MDN: HTML Drag and Drop API](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API)
- [Atlassian pragmatic-drag-and-drop](https://atlassian.design/components/pragmatic-drag-and-drop/)

### D. ADR 히스토리

| ADR | 결정 | Status |
|-----|------|--------|
| [001](./docs/adr/001-cross-window-communication.md) | BroadcastChannel 선택 | 대체됨 (002) |
| [002](./docs/adr/002-native-datatransfer-cross-window.md) | 순수 dataTransfer 사용 | **Accepted** |
| [003](./docs/adr/003-dnd-abstraction-pattern.md) | Registry + Headless Hooks | 발전됨 (004) |
| [004](./docs/adr/004-core-wrapper-dnd-pattern.md) | Core + Wrapper 패턴 | **Accepted** |

### E. 프로젝트 구조

```
packages/
├── core-wrapper-dnd-app/     # 최종 구현 (ADR-004)
│   └── src/
│       ├── dnd/              # DnD 라이브러리
│       │   ├── types.ts
│       │   ├── core.ts
│       │   └── wrappers/
│       └── components/
│           ├── EmailList/    # ag-grid + Drag Source
│           ├── FileChip/     # Hook Drag Source
│           └── MailWrite/    # Drop Target
│
├── native-dnd-app/           # 실험용 (ADR-003)
└── docs/
    └── adr/                  # Architecture Decision Records
```
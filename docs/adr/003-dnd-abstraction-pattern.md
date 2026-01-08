# ADR-003: DnD 추상화 패턴 - Registry + Headless Hooks

## 상태
**Proposed** - ADR-002를 기반으로 한 추상화 레이어

## 날짜
2025-01-07

## 컨텍스트

ADR-002에서 순수 HTML5 dataTransfer만으로 크로스 윈도우 DnD가 가능함을 발견했다.
이제 두 가지 실용적인 문제가 남았다:

### 문제 1: DnD 흐름 파악의 어려움

```
현재 상황:
├── EmailList.tsx     → setData('EMAIL', ...)
├── FileChip.tsx      → setData('FILE', ...)
├── MailWrite.tsx     → getData('EMAIL' | 'FILE')
└── OrderPanel.tsx    → getData('FILE')

질문: "이메일은 어디서 어디로 드롭 가능하지?"
답변: 전체 코드를 검색해야 함 ❌
```

### 문제 2: 반복되는 이벤트 핸들러

```typescript
// 매번 작성하는 40줄의 보일러플레이트
const [isOver, setIsOver] = useState(false)
const dropCountRef = useRef(0)

const handleDragEnter = (e) => { ... }  // 10줄
const handleDragOver = (e) => { ... }   // 5줄
const handleDragLeave = (e) => { ... }  // 8줄
const handleDrop = (e) => { ... }       // 20줄
```

---

## 결정

### 해결책 1: Registry 패턴 (중앙화)

모든 DnD 타입과 흐름을 한 파일에서 정의한다.

```typescript
// 📁 src/dnd/registry.ts

// 1. 드래그 타입 (MIME type 사용)
export const DND_TYPES = {
  EMAIL: 'application/x-dnd-email',
  FILE: 'application/x-dnd-file',
} as const

export type DndType = typeof DND_TYPES[keyof typeof DND_TYPES]

// 2. 타입별 데이터 스키마
export interface DndDataMap {
  [DND_TYPES.EMAIL]: {
    emails: Array<{ id: string; subject: string; sender: string }>
  }
  [DND_TYPES.FILE]: {
    file: { id: string; name: string; size: number; url: string }
  }
}

// 3. 드래그 흐름 정의 ← 핵심!
export const DND_FLOWS = {
  [DND_TYPES.EMAIL]: {
    sources: ['EmailList'],
    targets: ['MailWrite'],
  },
  [DND_TYPES.FILE]: {
    sources: ['FileChip', 'OrderPanel'],
    targets: ['MailWrite', 'OrderPanel'],
  },
} as const

// 4. 타입 헬퍼
export type DndData<T extends DndType> = DndDataMap[T]
```

#### 이점

| 질문 | Before | After |
|------|--------|-------|
| "이메일은 어디로?" | 전체 검색 | `DND_FLOWS[EMAIL].targets` |
| "OrderPanel은 뭘 받지?" | 전체 검색 | `DND_FLOWS` 확인 |
| 새 타입 추가 | 여러 파일 수정 | registry.ts만 |

---

### 해결책 2: Headless Hook 패턴 (UI/로직 분리)

이벤트 핸들러를 Hook으로 캡슐화한다.

```typescript
// 📁 src/dnd/hooks.ts

// ═══════════════════════════════════════════════════════════════
// useDraggable - Drag Source
// ═══════════════════════════════════════════════════════════════
export function useDraggable<T extends DndType>(config: {
  type: T
  data: DndData<T>
  disabled?: boolean
}) {
  const { type, data, disabled = false } = config
  const [isDragging, setIsDragging] = useState(false)

  const dragHandlers = {
    draggable: !disabled,

    onDragStart: useCallback((e: React.DragEvent) => {
      e.dataTransfer.effectAllowed = 'copyMove'
      e.dataTransfer.setData(type, JSON.stringify(data))
      setIsDragging(true)
    }, [type, data]),

    onDragEnd: useCallback(() => {
      setIsDragging(false)
    }, []),
  }

  return { isDragging, dragHandlers }
}

// ═══════════════════════════════════════════════════════════════
// useDroppable - Drop Target
// ═══════════════════════════════════════════════════════════════
export function useDroppable<T extends DndType>(config: {
  accepts: T[]
  onDrop: (type: T, data: DndData<T>, source: 'same-window' | 'cross-window') => void
  disabled?: boolean
}) {
  const { accepts, onDrop, disabled = false } = config
  const [isOver, setIsOver] = useState(false)
  const [activeType, setActiveType] = useState<T | null>(null)
  const dropCountRef = useRef(0)

  const dropHandlers = {
    onDragEnter: useCallback((e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      dropCountRef.current++

      for (const type of accepts) {
        if (e.dataTransfer.types.includes(type)) {
          setActiveType(type)
          setIsOver(true)
          break
        }
      }
    }, [accepts, disabled]),

    onDragOver: useCallback((e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    }, [disabled]),

    onDragLeave: useCallback((e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      dropCountRef.current--
      if (dropCountRef.current === 0) {
        setIsOver(false)
        setActiveType(null)
      }
    }, [disabled]),

    onDrop: useCallback((e: React.DragEvent) => {
      if (disabled) return
      e.preventDefault()
      dropCountRef.current = 0
      setIsOver(false)
      setActiveType(null)

      for (const type of accepts) {
        const rawData = e.dataTransfer.getData(type)
        if (rawData) {
          const data = JSON.parse(rawData) as DndData<T>
          const source = window.dragSourceWindow === window
            ? 'same-window'
            : 'cross-window'
          onDrop(type as T, data, source)
          break
        }
      }
    }, [accepts, onDrop, disabled]),
  }

  return { isOver, activeType, dropHandlers }
}
```

---

## 해결책 3: Hook + MobX Model 이중화

AIMS3는 MobX와 Zustand가 공존한다. DnD도 **두 가지 구현**을 제공한다.

### 구조

```
📁 dnd/
├── registry.ts              # 공통: DND_TYPES, DndDataMap
├── core.ts                  # 공통: dataTransfer 유틸
├── hooks/
│   ├── useDraggable.ts      # React Hook (useState 기반)
│   └── useDroppable.ts
├── models/
│   ├── DraggableModel.ts    # MobX Model (observable 기반)
│   └── DroppableModel.ts
└── index.ts
```

### 1. Hook (useState 기반)

```typescript
// 📁 hooks/useDroppable.ts
export function useDroppable<T extends DndType>(config: {
  accepts: T[]
  onDrop: (type: T, data: DndData<T>, source: DropSource) => void
}) {
  const [isOver, setIsOver] = useState(false)
  const [activeType, setActiveType] = useState<T | null>(null)
  const dropCountRef = useRef(0)

  const dropHandlers = useMemo(() => ({
    onDragEnter: (e: React.DragEvent) => {
      e.preventDefault()
      dropCountRef.current++
      for (const type of config.accepts) {
        if (e.dataTransfer.types.includes(type)) {
          setActiveType(type)
          setIsOver(true)
          break
        }
      }
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault()
    },
    onDragLeave: (e: React.DragEvent) => {
      e.preventDefault()
      dropCountRef.current--
      if (dropCountRef.current === 0) {
        setIsOver(false)
        setActiveType(null)
      }
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault()
      dropCountRef.current = 0
      setIsOver(false)
      setActiveType(null)
      // ... parse and call onDrop
    },
  }), [config.accepts, config.onDrop])

  return { isOver, activeType, dropHandlers }
}
```

**사용처**:
- 단순 컴포넌트
- Zustand 환경
- 프로토타입

### 2. MobX Model (observable 기반)

```typescript
// 📁 models/DroppableModel.ts
import { makeAutoObservable, action } from 'mobx'

export class DroppableModel<T extends DndType> {
  isOver = false
  activeType: T | null = null
  private dropCount = 0

  constructor(
    private accepts: T[],
    private onDropCallback: (type: T, data: DndData<T>, source: DropSource) => void
  ) {
    makeAutoObservable(this, {
      dropHandlers: false,  // getter는 observable 제외
    })
  }

  private setOver = action((type: T) => {
    this.isOver = true
    this.activeType = type
  })

  private reset = action(() => {
    this.isOver = false
    this.activeType = null
  })

  get dropHandlers() {
    return {
      onDragEnter: (e: React.DragEvent) => {
        e.preventDefault()
        this.dropCount++
        for (const type of this.accepts) {
          if (e.dataTransfer.types.includes(type)) {
            this.setOver(type)
            break
          }
        }
      },
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault()
      },
      onDragLeave: (e: React.DragEvent) => {
        e.preventDefault()
        this.dropCount--
        if (this.dropCount === 0) {
          this.reset()
        }
      },
      onDrop: (e: React.DragEvent) => {
        e.preventDefault()
        this.dropCount = 0
        this.reset()

        for (const type of this.accepts) {
          const rawData = e.dataTransfer.getData(type)
          if (rawData) {
            const data = JSON.parse(rawData) as DndData<T>
            const source = detectSource()
            this.onDropCallback(type, data, source)
            break
          }
        }
      },
    }
  }
}
```

**사용처**:
- MobX Model에서 조합
- AIMS3 레거시 코드

### AIMS3 적용 예시 (MobX Model 조합)

```typescript
// 📁 MailWriteModel.ts
class MailWriteModel {
  attachments: AttachedFile[] = []

  // ✨ DroppableModel 조합
  droppable = new DroppableModel(
    [DND_TYPES.EMAIL, DND_TYPES.FILE],
    this.addFromDrop
  )

  constructor() {
    makeAutoObservable(this)
  }

  addFromDrop = (type: DndType, data: DndData<typeof type>, source: DropSource) => {
    if (type === DND_TYPES.EMAIL) {
      this.attachments.push(...data.emails.map(e => ({ ...e, source })))
    } else {
      this.attachments.push({ ...data.file, source })
    }
  }
}

// 📁 MailWrite.tsx
const MailWrite = observer(function MailWrite() {
  const model = useMailWriteModel()

  return (
    <div {...model.droppable.dropHandlers}>
      {/* observer가 droppable.isOver 변경 감지 */}
      {model.droppable.isOver && (
        <div>📥 {model.droppable.activeType} 드롭 가능!</div>
      )}

      {/* observer가 attachments 변경 감지 */}
      {model.attachments.map(a => (
        <div key={a.id}>{a.name}</div>
      ))}
    </div>
  )
})
```

### 비교

| 항목 | Hook (useDroppable) | MobX (DroppableModel) |
|------|---------------------|----------------------|
| **상태 관리** | useState | observable |
| **사용 패턴** | 컴포넌트에서 직접 | Model에서 조합 |
| **리렌더 트리거** | setState | observer |
| **DevTools** | React DevTools | MobX DevTools |
| **적합한 환경** | Zustand, 단순 앱 | AIMS3, MobX 앱 |

### 선택 기준

```
질문: "이 컴포넌트에 MobX Model이 있나?"

  Yes → DroppableModel 조합
        model.droppable = new DroppableModel(...)

  No  → useDroppable Hook 사용
        const { isOver, dropHandlers } = useDroppable(...)
```

### 장점

1. **각자 역할 명확** - Hook은 Hook답게, Model은 Model답게
2. **AIMS3 패턴과 일치** - Model 조합 방식 익숙함
3. **어댑터 복잡도 없음** - 직관적 사용
4. **점진적 마이그레이션** - Hook → Model 또는 Model → Hook 전환 용이

---

## 적용 예시

### Before: 명령형 (40줄)

```typescript
function FileChip({ file }) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/x-dnd-file', JSON.stringify({ file }))
    e.dataTransfer.effectAllowed = 'copyMove'
    setIsDragging(true)
  }

  const handleDragEnd = () => {
    setIsDragging(false)
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      📄 {file.name}
    </div>
  )
}
```

### After: 선언형 (10줄)

```typescript
import { useDraggable, DND_TYPES } from '../dnd'

function FileChip({ file }) {
  const { isDragging, dragHandlers } = useDraggable({
    type: DND_TYPES.FILE,
    data: { file },
  })

  return (
    <div {...dragHandlers} style={{ opacity: isDragging ? 0.5 : 1 }}>
      📄 {file.name}
    </div>
  )
}
```

### Drop Target 예시

```typescript
import { useDroppable, DND_TYPES } from '../dnd'

function MailWrite() {
  const [attachments, setAttachments] = useState([])

  const handleDrop = useCallback((type, data, source) => {
    if (type === DND_TYPES.EMAIL) {
      // TypeScript: data.emails 자동 완성 ✅
      setAttachments(prev => [...prev, ...data.emails])
    } else if (type === DND_TYPES.FILE) {
      // TypeScript: data.file 자동 완성 ✅
      setAttachments(prev => [...prev, data.file])
    }
  }, [])

  const { isOver, activeType, dropHandlers } = useDroppable({
    accepts: [DND_TYPES.EMAIL, DND_TYPES.FILE],
    onDrop: handleDrop,
  })

  return (
    <div {...dropHandlers} style={{ background: isOver ? '#eff6ff' : 'white' }}>
      {isOver && `${activeType} 드롭 가능`}
    </div>
  )
}
```

---

## 아키텍처

```
┌─────────────────────────────────────────────────────────────────┐
│                    📁 dnd/registry.ts                           │
│  ─────────────────────────────────────────────────────────────  │
│  • DND_TYPES: 모든 드래그 타입 정의                             │
│  • DndDataMap: 타입별 데이터 스키마                             │
│  • DND_FLOWS: Source → Target 관계 (문서화 목적)                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    📁 dnd/hooks.ts                              │
│  ─────────────────────────────────────────────────────────────  │
│  • useDraggable(type, data) → { isDragging, dragHandlers }     │
│  • useDroppable(accepts, onDrop) → { isOver, dropHandlers }    │
│  • useDndMonitor() → 디버깅용 전역 감시                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    📁 Components                                │
│  ─────────────────────────────────────────────────────────────  │
│  • EmailList: useDraggable(EMAIL, { emails })                  │
│  • FileChip: useDraggable(FILE, { file })                      │
│  • MailWrite: useDroppable([EMAIL, FILE], onDrop)              │
│  • OrderPanel: useDroppable([FILE], onDrop)                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 비교 요약

| 항목 | Before (ADR-002) | After (ADR-003) |
|------|------------------|-----------------|
| **타입 정의** | 각 컴포넌트에 분산 | `registry.ts` 중앙화 |
| **흐름 파악** | 전체 검색 필요 | `DND_FLOWS` 한눈에 |
| **이벤트 핸들러** | 40줄 직접 작성 | `{...handlers}` 스프레드 |
| **타입 안전성** | 런타임 에러 위험 | 컴파일 타임 체크 |
| **Provider** | 없음 ✅ | 없음 ✅ (유지) |
| **크로스 윈도우** | dataTransfer | dataTransfer (유지) |

---

## 대안 검토

### 1. dnd-kit 사용

```typescript
// dnd-kit 방식
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core'

<DndContext>
  <DraggableItem />
  <DroppableArea />
</DndContext>
```

**기각 이유**:
- Provider(DndContext) 필수
- 크로스 윈도우 미지원
- 추가 번들 사이즈 (~15kb)

### 2. pragmatic-drag-and-drop 사용

```typescript
// Atlassian 방식
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop'

useEffect(() => {
  return draggable({ element: ref.current, ... })
}, [])
```

**검토 중**:
- Provider 불필요 ✅
- 크로스 윈도우 지원 (dataTransfer 기반) ✅
- 검증된 라이브러리 (Trello, Jira, Confluence)
- 번들 사이즈 ~10kb

**결론**: 직접 구현 vs pragmatic-drag-and-drop 도입 중 선택 필요

---

## 결과

### 구현 계획

1. **Phase 1**: `dnd/registry.ts` 생성
2. **Phase 2**: `dnd/hooks.ts` 생성 (useDraggable, useDroppable)
3. **Phase 3**: 기존 컴포넌트 마이그레이션
4. **Phase 4**: 테스트 및 검증

### 예상 효과

- **코드량 감소**: 컴포넌트당 ~30줄 → ~10줄
- **문서화 효과**: DND_FLOWS로 흐름 자동 문서화
- **타입 안전성**: 잘못된 타입 조합 컴파일 에러
- **유지보수성**: Hook 수정 시 전체 반영

---

## 참고

### 관련 ADR
- [ADR-001: 크로스 윈도우 통신](./001-cross-window-communication.md)
- [ADR-002: 순수 dataTransfer 크로스 윈도우 DnD](./002-native-datatransfer-cross-window.md)

### 참고 라이브러리
- [dnd-kit](https://docs.dndkit.com) - Headless Hook 패턴 참고
- [pragmatic-drag-and-drop](https://atlassian.design/components/pragmatic-drag-and-drop/) - Monitor 패턴 참고

### 참고 문서
- [React DnD Patterns](https://clouddevs.com/react/usedraggable-hook/)
- [KendoReact Draggable](https://www.telerik.com/kendo-react-ui/components/common/drag-and-drop/draggable)

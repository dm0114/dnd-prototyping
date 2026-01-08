# ADR-004: Popup 간 Drag and Drop 인터페이스 설계

## Status
Accepted

## Context
- Popup ↔ 부모창 간 DnD 구현 필요
- MobX 로컬 상태 + Zustand 글로벌 상태 혼용 환경
- 훅은 MobX 클래스 모델 내부에서 사용 불가
- 상태 이중화 문제 방지 필요

## Decision

### 기술 선택: Native Drag API

**후보**
- Native Drag API
- BroadcastChannel
- PostMessage

**선택: Native Drag API**
- OS 레벨 드래그 시스템 사용 (브라우저 메모리 공유 아님)
- 별도 채널 관리 불필요
- 다른 창/브라우저 간 전달 가능 (검증 완료)

### Native Drag API 동작 원리

**핵심: OS 레벨 시스템 인터랙션**

```
┌─────────────────┐     OS Drag System     ┌─────────────────┐
│  Browser A      │ ◄──────────────────────► │  Browser B      │
│  (Chrome)       │     DataTransfer        │  (Firefox)      │
└─────────────────┘                         └─────────────────┘
         ▲                                           ▲
         │                                           │
         └──────────────► OS Clipboard ◄─────────────┘
                        (시스템 레벨)
```

**동작 방식**
1. `dragstart` 시 `dataTransfer.setData()`로 데이터 저장
2. 브라우저가 OS 드래그 시스템에 데이터 전달
3. OS가 드래그 중인 데이터를 시스템 레벨에서 관리
4. 다른 창/앱에서 `drop` 시 OS가 데이터 전달
5. `dataTransfer.getData()`로 수신

**가능한 것**
- 같은 브라우저 다른 탭/창 간 DnD ✅
- 다른 브라우저 간 DnD ✅
- 브라우저 ↔ 네이티브 앱 간 DnD ✅ (ex: 파일 탐색기)

**MIME 타입별 호환성**

| 항목 | 지원 | 비고 |
|------|------|------|
| 표준 MIME (`text/plain`, `text/html`, `text/uri-list`) | ✅ | 모든 앱 호환 |
| 커스텀 MIME (`application/x-file-item`) | ⚠️ | **같은 origin 웹앱 내에서만** |
| 모바일 | ❌ | 미지원 |

**보안 모델**
- 드래그 중에는 MIME 타입 키만 노출, **데이터는 `drop` 시에만 접근 가능**
- 크로스 origin iframe 간 드래그는 브라우저가 제한
- DataTransfer 객체는 브라우저가 생성/관리 (스크립트로 임의 생성 불가)

**우리 케이스 (Popup ↔ 부모창)**
- 같은 origin이므로 커스텀 MIME 사용 가능 ✅
- OS 레벨 드래그 시스템으로 창 간 데이터 전달 ✅

**참고 자료**
- [Breaking down barriers using the DataTransfer API | web.dev](https://web.dev/articles/datatransfer)
- [HTML Drag and Drop API | MDN](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API)
- [DataTransfer | MDN](https://developer.mozilla.org/en-US/docs/Web/API/DataTransfer)

### 아키텍처: Core + Wrapper 패턴

```
createDropTarget / createDragSource  ← Core (순수 함수, 상태 없음)
        ↓
   ┌────┴────┐
useDrop    DropModel   ← Wrapper (각자 상태 관리)
useDrag    DragModel
```

**Core 함수**
- 순수 함수, 상태 없음
- props 객체 생성, 콜백만 주입받음
- 프레임워크 무관 재사용

**Wrapper**
- Hook: React 컴포넌트용
- Model: MobX 클래스용
- 각자 방식으로 상태 관리 (`isDragging`, `isDragOver`)
- Core 함수 props 그대로 노출

### 타입 설계: Discriminated Union

```typescript
export type DropEvent =
  | { type: typeof DragTypes.FILE; data: { id: string; fileName: string } }
  | { type: typeof DragTypes.MAIL; data: { id: string; subject: string } };
```

- `type` 분기 시 `data` 자동 추론
- 별도 Map 타입 불필요

### 흐름 문서화: DND_FLOWS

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

**용도**
- 코드 문서화: "이메일은 어디로 드롭 가능하지?" → `DND_FLOWS[DragTypes.EMAIL].targets`
- 새 개발자 온보딩 시 흐름 파악 용이
- 런타임 검증 없이 문서화 목적으로만 사용 (타입 시스템으로 충분)

## Implementation

### 파일 구조

```
📁 dnd/
├── types.ts           # DragTypes, DropEvent, DropEventOf, DND_FLOWS
├── core.ts            # createDragSource, createDropTarget, setDragData
├── wrappers/
│   ├── hooks.ts       # useDraggable, useDroppable (Wrapper)
│   ├── models.ts      # DragModel, DropModel (Wrapper)
│   ├── aggrid.ts      # createAgGridDragHandler (Helper)
│   └── index.ts
└── index.ts           # Re-exports
```

### Core Functions

```typescript
// core.ts - 순수 함수, 상태 없음

export function createDragSource<T extends DragType>(
  type: T,
  getData: () => DropEventOf<T>['data'],
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
  }
) {
  return {
    draggable: true,
    onDragStart: (e: React.DragEvent) => {
      e.dataTransfer.setData(type, JSON.stringify(getData()));
      callbacks?.onStart?.();
    },
    onDragEnd: () => {
      callbacks?.onEnd?.();
    },
  };
}

export function createDropTarget<T extends DragType>(
  accept: T[],
  callbacks: {
    onEnter?: () => void;
    onLeave?: () => void;
    onDrop: (event: DropEventOf<T>) => void;
  }
) {
  return {
    onDragOver: (e: React.DragEvent) => e.preventDefault(),
    onDragEnter: () => callbacks.onEnter?.(),
    onDragLeave: () => callbacks.onLeave?.(),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      callbacks.onLeave?.();
      for (const type of accept) {
        if (e.dataTransfer.types.includes(type)) {
          callbacks.onDrop({
            type,
            data: JSON.parse(e.dataTransfer.getData(type)),
          } as DropEventOf<T>);
          return;
        }
      }
    },
  };
}
```

### Hook Wrapper

```typescript
// hooks.ts - React 컴포넌트용

export function useDrag<T extends DragType>(
  type: T,
  getData: () => DropEventOf<T>['data']
) {
  const [isDragging, setIsDragging] = useState(false);

  const props = createDragSource(type, getData, {
    onStart: () => setIsDragging(true),
    onEnd: () => setIsDragging(false),
  });

  return { isDragging, props };
}

export function useDrop<T extends DragType>(
  accept: T[],
  onDrop: (event: DropEventOf<T>) => void
) {
  const [isDragOver, setIsDragOver] = useState(false);

  const props = createDropTarget(accept, {
    onEnter: () => setIsDragOver(true),
    onLeave: () => setIsDragOver(false),
    onDrop,
  });

  return { isDragOver, props };
}
```

### MobX Wrapper

```typescript
// models.ts - MobX 클래스용

export class DragModel<T extends DragType> {
  isDragging = false;

  constructor(
    private type: T,
    private getData: () => DropEventOf<T>['data']
  ) {
    makeObservable(this, { isDragging: observable });
  }

  get props() {
    return createDragSource(this.type, this.getData, {
      onStart: () => { this.isDragging = true; },
      onEnd: () => { this.isDragging = false; },
    });
  }
}

export class DropModel<T extends DragType> {
  isDragOver = false;

  constructor(
    private accept: T[],
    private onDrop: (event: DropEventOf<T>) => void
  ) {
    makeObservable(this, { isDragOver: observable });
  }

  get props() {
    return createDropTarget(this.accept, {
      onEnter: () => { this.isDragOver = true; },
      onLeave: () => { this.isDragOver = false; },
      onDrop: this.onDrop,
    });
  }
}
```

### ag-grid Helper (Wrapper가 아님)

ag-grid의 `dndSourceOnRowDrag`는 다른 환경과 추상화 수준이 다르다:

| 환경 | Core 호출 | 상태 관리 | 분류 |
|------|----------|----------|------|
| Hook (`useDraggable`) | `createDragSource()` | `useState` | **Wrapper** |
| MobX (`DragModel`) | `createDragSource()` | `observable` | **Wrapper** |
| ag-grid | `setDragData()` 직접 | ❌ 없음 | **Helper** |

**이유**:
- ag-grid의 `dndSourceOnRowDrag`는 `dragstart` 이벤트만 제공
- `onDragEnd` 콜백이 없어서 `createDragSource`의 전체 props가 필요 없음
- `isDragging` 상태는 ag-grid 내부에서 관리
- 따라서 Core의 `setDragData` 헬퍼만 사용

```typescript
// ag-grid Helper - Core 함수가 아닌 setDragData 헬퍼만 사용
export function createAgGridDragHandler<T extends DragType, RowData>(
  type: T,
  getData: (rows: RowData[]) => DropEventOf<T>['data'],
  getSelectedRows?: () => RowData[] | null
) {
  return (params: AgGridDragParams<RowData>) => {
    const rows = getSelectedRows?.() ?? [params.rowNode.data]
    if (params.dragEvent.dataTransfer) {
      setDragData(params.dragEvent.dataTransfer, type, getData(rows))
    }
  }
}
```

**결론**: ag-grid Handler는 Wrapper 패턴이 아니라 단순 Helper.
Core + Wrapper 구조에서 "Wrapper"는 상태 관리가 포함된 것만 해당한다.

## Usage Examples

### Hook 사용 (React 컴포넌트)

```typescript
function FileChip({ file }: { file: FileItem }) {
  const { isDragging, props } = useDrag(DragTypes.FILE, () => ({
    id: file.id,
    fileName: file.name,
  }));

  return (
    <div {...props} style={{ opacity: isDragging ? 0.5 : 1 }}>
      📄 {file.name}
    </div>
  );
}

function DropZone() {
  const { isDragOver, props } = useDrop([DragTypes.FILE], (event) => {
    // event.type === DragTypes.FILE 일 때
    // event.data.fileName 자동 추론 ✅
    console.log('Dropped:', event.data.fileName);
  });

  return (
    <div {...props} style={{ background: isDragOver ? '#eff6ff' : 'white' }}>
      Drop files here
    </div>
  );
}
```

### MobX Model 사용 (클래스 기반)

```typescript
class MailWriteModel {
  attachments: AttachedFile[] = [];

  // ✨ DropModel 조합
  drop = new DropModel([DragTypes.FILE, DragTypes.MAIL], this.handleDrop);

  constructor() {
    makeAutoObservable(this);
  }

  handleDrop = (event: DropEventOf<typeof DragTypes.FILE | typeof DragTypes.MAIL>) => {
    if (event.type === DragTypes.FILE) {
      // event.data.fileName 자동 추론 ✅
      this.attachments.push({ id: event.data.id, name: event.data.fileName });
    } else if (event.type === DragTypes.MAIL) {
      // event.data.subject 자동 추론 ✅
      this.attachments.push({ id: event.data.id, name: event.data.subject });
    }
  };
}

// Component
const MailWrite = observer(() => {
  const model = useMailWriteModel();

  return (
    <div {...model.drop.props}>
      {model.drop.isDragOver && '📥 드롭 가능!'}
      {model.attachments.map((a) => (
        <div key={a.id}>{a.name}</div>
      ))}
    </div>
  );
});
```

## Comparison: ADR-003 vs ADR-004

| 항목 | ADR-003 (Hook + Model 이중화) | ADR-004 (Core + Wrapper) |
|------|------------------------------|--------------------------|
| **Core 로직** | Hook/Model에 각각 구현 | 순수 함수로 분리 |
| **재사용성** | Hook/Model 별도 유지보수 | Core 함수 공유 |
| **상태 관리** | 각자 구현 | Wrapper에서 콜백 주입 |
| **타입 설계** | DndDataMap (Map) | Discriminated Union |
| **코드량** | 더 많음 | 더 적음 ✅ |
| **유지보수** | 두 곳 수정 필요 | Core만 수정 ✅ |

## Consequences

### 장점
- 상태 단일 소스 (이중화 없음)
- Core 함수 재사용
- 타입 안전한 페이로드 + 자동 추론
- 드롭존별 수용 타입 제한
- Hook/Model 동일한 Core 로직 공유

### 단점
- 모바일/터치 디바이스 미지원 (Native Drag API 한계)
- 커스텀 MIME은 네이티브 앱에서 무시됨 (웹앱 간에는 동작)

### 검증 완료
- ✅ 다른 창 간 커스텀 MIME 호환성 (같은 origin)
- ✅ OS 레벨 드래그 시스템 동작 확인

### 추후 고려
- 모바일 지원 필요 시 터치 이벤트 기반 대안 검토
- 필요 시 Pragmatic Drag and Drop 도입 검토

## References

- [ADR-002: 순수 dataTransfer 크로스 윈도우 DnD](./002-native-datatransfer-cross-window.md)
- [ADR-003: Registry + Headless Hooks](./003-dnd-abstraction-pattern.md)

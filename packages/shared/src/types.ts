// ============================================
// Drag 데이터 타입 (Discriminated Union)
// ============================================

export const DragDataType = {
  EMAIL: 'EMAIL',
  FILE: 'FILE',
  // 향후 확장: ORDER, CARGO, etc.
} as const
export type DragDataType = (typeof DragDataType)[keyof typeof DragDataType]

// Drag 출처 식별자
export const DragSource = {
  EMAIL_LIST: 'email-list',
  EMAIL_DETAIL: 'email-detail',
  ORDER_PANEL: 'order-panel',
} as const
export type DragSource = (typeof DragSource)[keyof typeof DragSource]

// ============================================
// Discriminated Union으로 확장 가능한 DragItem
// ============================================

// 공통 기본 필드
interface DragItemBase {
  id: string
  name: string
}

// 이메일 타입 (type === 'EMAIL')
export interface EmailDragItem extends DragItemBase {
  type: 'EMAIL'
  emlUrl: string | null // EML 다운로드 URL (null = Draft)
  subject: string // 이메일 제목
  from?: string
  to?: string[]
  receivedAt?: string
}

// 파일 타입 (type === 'FILE')
export interface FileDragItem extends DragItemBase {
  type: 'FILE'
  url: string // presigned URL 또는 다운로드 URL (필수)
  size: number // 파일 크기 (bytes) (필수)
  mimeType?: string
  extension?: string
}

// Discriminated Union (type으로 분기)
export type DragItem = EmailDragItem | FileDragItem

// ============================================
// DragData (전체 페이로드)
// ============================================

// 타입 안전한 DragData (items 타입이 type에 따라 결정됨)
export type DragData =
  | { type: 'EMAIL'; items: EmailDragItem[]; source: DragSource }
  | { type: 'FILE'; items: FileDragItem[]; source: DragSource }

// DataTransfer MIME 타입 키
export const DRAG_DATA_KEY = 'application/aims-dnd'

// ============================================
// BroadcastChannel 메시지
// ============================================

export const DndMessageType = {
  DRAG_START: 'DND_DRAG_START',
  DRAG_END: 'DND_DRAG_END',
  DROP: 'DND_DROP',
} as const
export type DndMessageType = (typeof DndMessageType)[keyof typeof DndMessageType]

export interface DndMessage {
  type: DndMessageType
  payload: DragData
  timestamp: number
}

// Drop 유효성 검증 결과
export interface DropValidation {
  valid: boolean
  reason?: string
}

// ============================================
// 타입 가드 - 별도 함수 불필요!
// ============================================
// TypeScript의 Discriminated Union은 type 필드 체크만으로 자동 추론됨
//
// 사용 예시:
// if (data.type === 'EMAIL') {
//   data.items  // 자동으로 EmailDragItem[]로 추론됨 ✅
//   data.items[0].emlUrl  // 자동 접근 가능 ✅
// }
//
// switch (item.type) {
//   case 'EMAIL':
//     item.subject  // 자동 추론 ✅
//     break
//   case 'FILE':
//     item.size     // 자동 추론 ✅
//     break
// }

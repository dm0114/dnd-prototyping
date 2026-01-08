/**
 * DnD Registry - 모든 드래그 타입과 흐름을 중앙에서 정의
 *
 * 질문: "이메일은 어디로 드롭 가능하지?"
 * 답변: DND_FLOWS[DND_TYPES.EMAIL].targets 확인!
 */

// ═══════════════════════════════════════════════════════════════
// 1. 드래그 타입 (MIME type 형식)
// ═══════════════════════════════════════════════════════════════
export const DND_TYPES = {
  EMAIL: 'application/x-dnd-email',
  FILE: 'application/x-dnd-file',
} as const

export type DndType = (typeof DND_TYPES)[keyof typeof DND_TYPES]

// ═══════════════════════════════════════════════════════════════
// 2. 타입별 데이터 스키마
// ═══════════════════════════════════════════════════════════════
export interface EmailItem {
  id: string
  subject: string
  sender: string
  emlUrl: string | null
}

export interface FileItem {
  id: string
  name: string
  size: number
  url: string
}

export interface DndDataMap {
  [DND_TYPES.EMAIL]: {
    emails: EmailItem[]
  }
  [DND_TYPES.FILE]: {
    file: FileItem
  }
}

// ═══════════════════════════════════════════════════════════════
// 3. 드래그 흐름 정의 - 문서화 + 런타임 검증용
// ═══════════════════════════════════════════════════════════════
export const DND_FLOWS = {
  [DND_TYPES.EMAIL]: {
    sources: ['EmailList'] as const,
    targets: ['MailWrite'] as const,
  },
  [DND_TYPES.FILE]: {
    sources: ['FileChip', 'OrderPanel'] as const,
    targets: ['MailWrite', 'OrderPanel'] as const,
  },
} as const

// ═══════════════════════════════════════════════════════════════
// 4. 타입 헬퍼
// ═══════════════════════════════════════════════════════════════
export type DndData<T extends DndType> = DndDataMap[T]

// 드롭 소스 구분
export type DropSource = 'same-window' | 'cross-window'

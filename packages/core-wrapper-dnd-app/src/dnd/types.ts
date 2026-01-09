/**
 * DnD Types - Discriminated Union 기반 타입 설계
 *
 * type 분기 시 data 자동 추론
 */

export const DragTypes = {
  FILE: 'application/x-dnd-file',
  EMAIL: 'application/x-dnd-email',
} as const

export type DragType = (typeof DragTypes)[keyof typeof DragTypes]

/**
 * 파일 아이템
 */
export interface FileItem {
  id: string
  name: string
  size: number
  url: string
}

/**
 * 이메일 아이템
 */
export interface EmailItem {
  id: string
  subject: string
  sender: string
  emlUrl: string | null
}

/**
 * Discriminated Union - type 분기 시 data 자동 추론
 */
export type DropEvent =
  | { type: typeof DragTypes.FILE; data: { file: FileItem } }
  | { type: typeof DragTypes.EMAIL; data: { emails: EmailItem[] } }
  | { type: typeof DragTypes.ORDER; data: { emails: ORDERItem[] } }

/**
 * 특정 타입의 DropEvent 추출
 */
export type DropEventOf<T extends DragType> = Extract<DropEvent, { type: T }>

/**
 * 드롭 소스 (같은 창 / 다른 창)
 */
export type DropSource = 'same-window' | 'cross-window'

/**
 * DnD 흐름 문서화
 *
 * "이메일은 어디로 드롭 가능하지?"
 * → DND_FLOWS[DragTypes.EMAIL].targets → ['MailWrite']
 */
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

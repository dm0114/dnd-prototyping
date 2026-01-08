import type { DropSource } from '../../dnd'

export interface AttachedFile {
  id: string
  name: string
  size?: number
  type: 'file' | 'email'
  source: DropSource
}

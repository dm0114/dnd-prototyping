export interface AttachedFile {
  id: string
  name: string
  size?: number
  type: 'file' | 'email'
  source: 'same-window' | 'cross-window'
}

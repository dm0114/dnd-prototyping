export interface OrderFile {
  id: string
  name: string
  size: number
  url: string
  source: 'order' | 'external'
}

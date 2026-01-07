export interface OrderItem {
  id: string
  name: string
  type: 'email' | 'file'
  sourceId: string
}

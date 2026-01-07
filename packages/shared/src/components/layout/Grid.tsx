import type { ReactNode } from 'react'

interface GridProps {
  children: ReactNode
}

export function Grid({ children }: GridProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
      {children}
    </div>
  )
}

interface ColumnProps {
  children: ReactNode
}

export function Column({ children }: ColumnProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {children}
    </div>
  )
}

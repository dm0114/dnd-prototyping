import type { ReactNode } from 'react'

interface PageProps {
  children: ReactNode
}

export function Page({ children }: PageProps) {
  return (
    <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto' }}>
      {children}
    </div>
  )
}

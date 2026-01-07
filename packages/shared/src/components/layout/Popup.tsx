import type { ReactNode } from 'react'

interface PopupProps {
  children: ReactNode
}

export function Popup({ children }: PopupProps) {
  return (
    <div style={{ padding: 16, height: '100vh', boxSizing: 'border-box' }}>
      {children}
    </div>
  )
}

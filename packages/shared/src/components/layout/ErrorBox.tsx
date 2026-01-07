import type { ReactNode } from 'react'

interface ErrorBoxProps {
  children: ReactNode
}

export function ErrorBox({ children }: ErrorBoxProps) {
  return (
    <div
      style={{
        padding: 20,
        background: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: 8,
      }}
    >
      {children}
    </div>
  )
}

import type { ReactNode } from 'react'

interface FooterProps {
  children: ReactNode
}

export function Footer({ children }: FooterProps) {
  return (
    <footer
      style={{
        marginTop: 20,
        padding: 12,
        background: '#f3f4f6',
        borderRadius: 8,
        fontSize: 13,
      }}
    >
      {children}
    </footer>
  )
}

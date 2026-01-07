import type { ReactNode } from 'react'

interface HeaderProps {
  color: string
  icon: string
  title: string
  subtitle?: ReactNode
  children?: ReactNode
}

export function Header({ color, icon, title, subtitle, children }: HeaderProps) {
  return (
    <header
      style={{
        marginBottom: 20,
        padding: 16,
        background: color,
        color: 'white',
        borderRadius: 8,
      }}
    >
      <h1 style={{ margin: 0 }}>{icon} {title}</h1>
      {subtitle && (
        <p style={{ margin: '8px 0 0', opacity: 0.8 }}>{subtitle}</p>
      )}
      {children && (
        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>{children}</div>
      )}
    </header>
  )
}

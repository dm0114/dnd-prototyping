import type { ReactNode } from 'react'

interface PopupHeaderProps {
  color: string
  children: ReactNode
}

export function PopupHeader({ color, children }: PopupHeaderProps) {
  return (
    <div
      style={{
        marginBottom: 12,
        padding: 8,
        background: color,
        color: 'white',
        borderRadius: 6,
        fontSize: 13,
      }}
    >
      {children}
    </div>
  )
}

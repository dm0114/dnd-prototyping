import type { ReactNode, MouseEventHandler } from 'react'

interface ButtonProps {
  color: string
  onClick: MouseEventHandler<HTMLButtonElement>
  children: ReactNode
}

export function Button({ color, onClick, children }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '8px 16px',
        background: 'white',
        color: color,
        border: 'none',
        borderRadius: 4,
        cursor: 'pointer',
        fontWeight: 500,
      }}
    >
      {children}
    </button>
  )
}

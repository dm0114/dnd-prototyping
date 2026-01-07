// App Theme Colors
export const appThemes = {
  broadcastChannel: {
    primary: '#1e40af',
    name: 'BroadcastChannel',
    icon: '📡',
  },
  sharedWorker: {
    primary: '#059669',
    name: 'SharedWorker',
    icon: '👷',
  },
  postMessage: {
    primary: '#7c3aed',
    name: 'postMessage',
    icon: '📬',
  },
  localStorage: {
    primary: '#dc2626',
    name: 'localStorage',
    icon: '💾',
  },
} as const

export type AppThemeKey = keyof typeof appThemes
export type AppTheme = typeof appThemes[AppThemeKey]

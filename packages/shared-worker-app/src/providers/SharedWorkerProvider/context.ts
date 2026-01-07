import { createContext } from 'react'
import type { SharedWorkerContextValue } from './types'

export const SharedWorkerContext = createContext<SharedWorkerContextValue | null>(null)

import { createContext } from 'react'
import type { BroadcastChannelContextValue } from './types'

export const BroadcastChannelContext =
  createContext<BroadcastChannelContextValue | null>(null)

import { createContext } from 'react'
import type { PostMessageContextValue } from './types'

export const PostMessageContext = createContext<PostMessageContextValue | null>(null)

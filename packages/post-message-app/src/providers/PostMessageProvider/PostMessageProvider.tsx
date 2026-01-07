import { useEffect, useRef, useCallback, useMemo, useState } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { PostMessageContext } from './context'
import type { PostMessageProviderProps } from './types'

const MESSAGE_TYPE = 'DND_POST_MESSAGE'

interface PostMessageData {
  type: typeof MESSAGE_TYPE
  payload: DragData
}

export function PostMessageProvider({ children }: PostMessageProviderProps) {
  const childWindowsRef = useRef<Map<string, Window>>(new Map())
  const listenersRef = useRef<Set<(data: DragData) => void>>(new Set())
  const [isChild] = useState(() => window.opener !== null)

  useEffect(() => {
    const handleMessage = (event: MessageEvent<PostMessageData>) => {
      if (event.data?.type === MESSAGE_TYPE) {
        console.log('[postMessage] Received:', event.data.payload)
        listenersRef.current.forEach(listener => listener(event.data.payload))
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  const openPopup = useCallback((type: 'mailwrite' | 'orderpanel') => {
    const width = 500
    const height = 400
    const left = window.screenX + (type === 'mailwrite' ? 100 : 650)
    const top = window.screenY + 100

    const popup = window.open(
      `${window.location.origin}/popup/${type}`,
      `popup-${type}`,
      `width=${width},height=${height},left=${left},top=${top}`
    )

    if (popup) {
      childWindowsRef.current.set(type, popup)
    }
  }, [])

  const broadcast = useCallback((data: DragData) => {
    const message: PostMessageData = { type: MESSAGE_TYPE, payload: data }

    if (isChild && window.opener) {
      window.opener.postMessage(message, '*')
      console.log('[postMessage] Sent to parent:', data)
    } else {
      childWindowsRef.current.forEach((popup, name) => {
        if (!popup.closed) {
          popup.postMessage(message, '*')
          console.log(`[postMessage] Sent to ${name}:`, data)
        }
      })
    }
  }, [isChild])

  const subscribe = useCallback((listener: (data: DragData) => void) => {
    listenersRef.current.add(listener)
    return () => {
      listenersRef.current.delete(listener)
    }
  }, [])

  const value = useMemo(
    () => ({ broadcast, subscribe, openPopup, isChild }),
    [broadcast, subscribe, openPopup, isChild]
  )

  return (
    <PostMessageContext.Provider value={value}>
      {children}
    </PostMessageContext.Provider>
  )
}

import { useEffect, useRef, useCallback, useMemo } from 'react'
import type { DragData, DndMessage } from '@dnd-prototype/shared'
import { DndMessageType } from '@dnd-prototype/shared'
import { BroadcastChannelContext } from './context'
import type { BroadcastChannelProviderProps } from './types'

export function BroadcastChannelProvider({
  children,
  channelName = 'dnd-broadcast-channel',
}: BroadcastChannelProviderProps) {
  const channelRef = useRef<BroadcastChannel | null>(null)
  const listenersRef = useRef<Set<(data: DragData) => void>>(new Set())

  // 채널 초기화 및 메시지 수신
  useEffect(() => {
    channelRef.current = new BroadcastChannel(channelName)

    channelRef.current.onmessage = (event: MessageEvent<DndMessage>) => {
      if (event.data.type === DndMessageType.DROP) {
        console.log('[BroadcastChannel] Received:', event.data.payload)
        // 모든 구독자에게 전달
        listenersRef.current.forEach(listener => {
          listener(event.data.payload)
        })
      }
    }

    return () => {
      channelRef.current?.close()
      channelRef.current = null
    }
  }, [channelName])

  // broadcast 함수 (안정적 참조)
  const broadcast = useCallback((data: DragData) => {
    if (!channelRef.current) return

    const message: DndMessage = {
      type: DndMessageType.DROP,
      payload: data,
      timestamp: Date.now(),
    }

    console.log('[BroadcastChannel] Broadcasting:', data)
    channelRef.current.postMessage(message)
  }, [])

  // subscribe 함수 (안정적 참조)
  const subscribe = useCallback((listener: (data: DragData) => void) => {
    listenersRef.current.add(listener)

    // cleanup 함수 반환
    return () => {
      listenersRef.current.delete(listener)
    }
  }, [])

  // Context value (안정적 참조 - 리렌더링 방지)
  const value = useMemo(
    () => ({ broadcast, subscribe }),
    [broadcast, subscribe]
  )

  return (
    <BroadcastChannelContext.Provider value={value}>
      {children}
    </BroadcastChannelContext.Provider>
  )
}

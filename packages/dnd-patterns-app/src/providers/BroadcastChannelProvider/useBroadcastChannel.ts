import { useContext, useEffect } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { BroadcastChannelContext } from './context'

/**
 * BroadcastChannel Context 사용 hook
 * Provider 내부에서만 사용 가능
 */
export function useBroadcastChannel() {
  const context = useContext(BroadcastChannelContext)

  if (!context) {
    throw new Error(
      'useBroadcastChannel must be used within a BroadcastChannelProvider'
    )
  }

  return context
}

/**
 * Cross-window 메시지 수신을 위한 hook
 * 컴포넌트 마운트 시 자동 구독, 언마운트 시 자동 해제
 */
export function useBroadcastChannelSubscribe(
  onReceive: (data: DragData) => void
) {
  const { subscribe } = useBroadcastChannel()

  useEffect(() => {
    const unsubscribe = subscribe(onReceive)
    return unsubscribe
  }, [subscribe, onReceive])
}

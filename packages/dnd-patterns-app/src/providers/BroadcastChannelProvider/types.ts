import type { DragData } from '@dnd-prototype/shared'

export interface BroadcastChannelContextValue {
  /** Cross-window로 DragData 전송 */
  broadcast: (data: DragData) => void
  /** Cross-window 메시지 수신 구독 (cleanup 함수 반환) */
  subscribe: (listener: (data: DragData) => void) => () => void
}

export interface BroadcastChannelProviderProps {
  children: React.ReactNode
  /** 채널 이름 (기본값: 'dnd-broadcast-channel') */
  channelName?: string
}

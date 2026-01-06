import { useEffect, useRef, useCallback } from 'react'
import type { DragData, DndMessage } from './types'
import { DndMessageType } from './types'

const DND_CHANNEL_NAME = 'aims-dnd'
const STALE_THRESHOLD_MS = 5000 // 5초 이상 된 메시지 무시

interface UseCrossWindowDndOptions {
  enabled?: boolean
  onReceiveDrop?: (data: DragData) => void | Promise<void>
  onDragStart?: (data: DragData) => void
  onDragEnd?: () => void
}

export function useCrossWindowDnd(options: UseCrossWindowDndOptions = {}) {
  const channelRef = useRef<BroadcastChannel | null>(null)
  const { enabled = false, onReceiveDrop, onDragStart, onDragEnd } = options

  useEffect(() => {
    if (!enabled) return

    channelRef.current = new BroadcastChannel(DND_CHANNEL_NAME)

    channelRef.current.onmessage = (event: MessageEvent<DndMessage>) => {
      const message = event.data

      // Stale 메시지 필터링 (지연된 메시지 무시)
      if (Date.now() - message.timestamp > STALE_THRESHOLD_MS) {
        console.log('Ignoring stale DnD message')
        return
      }

      switch (message.type) {
        case DndMessageType.DROP:
          onReceiveDrop?.(message.payload)
          break
        case DndMessageType.DRAG_START:
          onDragStart?.(message.payload)
          break
        case DndMessageType.DRAG_END:
          onDragEnd?.()
          break
      }
    }

    return () => {
      channelRef.current?.close()
      channelRef.current = null
    }
  }, [enabled, onReceiveDrop, onDragStart, onDragEnd])

  const broadcastDragStart = useCallback((data: DragData) => {
    if (!channelRef.current) return

    const message: DndMessage = {
      type: DndMessageType.DRAG_START,
      payload: data,
      timestamp: Date.now(),
    }
    channelRef.current.postMessage(message)
  }, [])

  const broadcastDrop = useCallback((data: DragData) => {
    if (!channelRef.current) return

    const message: DndMessage = {
      type: DndMessageType.DROP,
      payload: data,
      timestamp: Date.now(),
    }
    channelRef.current.postMessage(message)
  }, [])

  const broadcastDragEnd = useCallback(() => {
    if (!channelRef.current) return

    // DragEnd는 payload가 의미 없으므로 빈 데이터
    const message: DndMessage = {
      type: DndMessageType.DRAG_END,
      payload: { type: 'FILE', items: [], source: 'email-detail' },
      timestamp: Date.now(),
    }
    channelRef.current.postMessage(message)
  }, [])

  return {
    broadcastDragStart,
    broadcastDrop,
    broadcastDragEnd,
  }
}

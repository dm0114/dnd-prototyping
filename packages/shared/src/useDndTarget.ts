import { useState, useRef, useCallback } from 'react'
import type { DragData, DragDataType, DragSource, DropValidation } from './types'
import { DRAG_DATA_KEY } from './types'

interface UseDndTargetOptions {
  acceptedTypes: DragDataType[]
  acceptedSources?: DragSource[]
  onDrop: (data: DragData) => void | Promise<void>
  onValidate?: (data: DragData) => DropValidation
}

export function useDndTarget(options: UseDndTargetOptions) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isValidDrop, setIsValidDrop] = useState(false)
  // Counter 패턴: 부모-자식 요소 간 dragEnter/dragLeave 버블링 처리
  const counter = useRef(0)

  const validateDrop = useCallback(
    (data: DragData): DropValidation => {
      // 커스텀 검증 (우선 적용)
      if (options.onValidate) {
        return options.onValidate(data)
      }

      // 기본 검증
      if (!options.acceptedTypes.includes(data.type)) {
        return { valid: false, reason: '지원하지 않는 데이터 타입입니다' }
      }
      if (
        options.acceptedSources &&
        !options.acceptedSources.includes(data.source)
      ) {
        return { valid: false, reason: '지원하지 않는 소스입니다' }
      }
      if (data.items.length === 0) {
        return { valid: false, reason: '드롭할 항목이 없습니다' }
      }
      // EMAIL 타입은 emlUrl 필수 (Draft 이메일 방지)
      if (data.type === 'EMAIL' && data.items.some((item) => !item.emlUrl)) {
        return { valid: false, reason: '임시저장 이메일은 첨부할 수 없습니다' }
      }
      return { valid: true }
    },
    [options]
  )

  const handleDragEnter = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      counter.current++

      if (counter.current === 1) {
        setIsDragOver(true)

        // 유효성 사전 검사 (같은 윈도우에서만 가능)
        try {
          const rawData = e.dataTransfer.getData(DRAG_DATA_KEY)
          if (rawData) {
            const data = JSON.parse(rawData) as DragData
            const validation = validateDrop(data)
            setIsValidDrop(validation.valid)
          } else {
            // 다른 윈도우에서 드래그 시 getData 불가 - 기본 허용
            setIsValidDrop(true)
          }
        } catch {
          // 파싱 실패 시 기본 허용 (drop에서 재검증)
          setIsValidDrop(true)
        }
      }
    },
    [validateDrop]
  )

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    counter.current--

    if (counter.current === 0) {
      setIsDragOver(false)
      setIsValidDrop(false)
    }
  }, [])

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      // dropEffect로 드롭 가능 여부 시각적 피드백
      e.dataTransfer.dropEffect = isValidDrop ? 'copy' : 'none'
    },
    [isValidDrop]
  )

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault()
      counter.current = 0
      setIsDragOver(false)
      setIsValidDrop(false)

      const rawData = e.dataTransfer.getData(DRAG_DATA_KEY)
      if (!rawData) return

      try {
        const data = JSON.parse(rawData) as DragData
        const validation = validateDrop(data)

        if (validation.valid) {
          await options.onDrop(data)
        } else {
          console.warn('Drop rejected:', validation.reason)
        }
      } catch (error) {
        console.error('Failed to parse drag data:', error)
      }
    },
    [options, validateDrop]
  )

  return {
    isDragOver,
    isValidDrop,
    dropZoneProps: {
      onDragEnter: handleDragEnter,
      onDragLeave: handleDragLeave,
      onDragOver: handleDragOver,
      onDrop: handleDrop,
    },
  }
}

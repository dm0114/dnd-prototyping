import { useState, useRef, useCallback } from 'react'
import type { DragData, DragDataType, DropValidation } from '../types'
import { DRAG_DATA_KEY } from '../types'

interface UseDndTargetOptions {
  acceptedTypes: DragDataType[]
  onDrop: (data: DragData) => void | Promise<void>
  onValidate?: (data: DragData) => DropValidation
}

export function useDndTarget(options: UseDndTargetOptions) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isValidDrop, setIsValidDrop] = useState(false)
  const counter = useRef(0)

  const validateDrop = useCallback(
    (data: DragData): DropValidation => {
      if (options.onValidate) {
        return options.onValidate(data)
      }

      if (!options.acceptedTypes.includes(data.type)) {
        return { valid: false, reason: '지원하지 않는 데이터 타입입니다' }
      }
      if (data.items.length === 0) {
        return { valid: false, reason: '드롭할 항목이 없습니다' }
      }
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

        try {
          const rawData = e.dataTransfer.getData(DRAG_DATA_KEY)
          if (rawData) {
            const data = JSON.parse(rawData) as DragData
            const validation = validateDrop(data)
            setIsValidDrop(validation.valid)
          } else {
            setIsValidDrop(true)
          }
        } catch {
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

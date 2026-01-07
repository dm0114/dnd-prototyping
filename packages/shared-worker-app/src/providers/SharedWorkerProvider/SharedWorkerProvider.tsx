import { useEffect, useRef, useCallback, useMemo, useState } from 'react'
import type { DragData } from '@dnd-prototype/shared'
import { SharedWorkerContext } from './context'
import type { SharedWorkerProviderProps } from './types'

const workerCode = `
  const connections = [];

  onconnect = (e) => {
    const port = e.ports[0];
    connections.push(port);

    port.onmessage = (event) => {
      connections.forEach((p) => {
        if (p !== port) {
          p.postMessage(event.data);
        }
      });
    };

    port.start();
  };
`

export function SharedWorkerProvider({ children }: SharedWorkerProviderProps) {
  const workerRef = useRef<SharedWorker | null>(null)
  const listenersRef = useRef<Set<(data: DragData) => void>>(new Set())
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const blob = new Blob([workerCode], { type: 'application/javascript' })
      const workerUrl = URL.createObjectURL(blob)

      workerRef.current = new SharedWorker(workerUrl, { name: 'dnd-shared-worker' })

      workerRef.current.port.onmessage = (event: MessageEvent<DragData>) => {
        console.log('[SharedWorker] Received:', event.data)
        listenersRef.current.forEach(listener => listener(event.data))
      }

      workerRef.current.port.start()
      setConnected(true)

      return () => {
        workerRef.current?.port.close()
        URL.revokeObjectURL(workerUrl)
      }
    } catch (e) {
      setError('SharedWorker not supported in this browser')
      console.error('SharedWorker error:', e)
    }
  }, [])

  const broadcast = useCallback((data: DragData) => {
    if (workerRef.current) {
      console.log('[SharedWorker] Broadcasting:', data)
      workerRef.current.port.postMessage(data)
    }
  }, [])

  const subscribe = useCallback((listener: (data: DragData) => void) => {
    listenersRef.current.add(listener)
    return () => {
      listenersRef.current.delete(listener)
    }
  }, [])

  const value = useMemo(
    () => ({ broadcast, subscribe, connected, error }),
    [broadcast, subscribe, connected, error]
  )

  return (
    <SharedWorkerContext.Provider value={value}>
      {children}
    </SharedWorkerContext.Provider>
  )
}

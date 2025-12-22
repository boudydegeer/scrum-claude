import { ref, readonly, computed, onUnmounted } from 'vue'
import type { Ref, ComputedRef } from 'vue'

export type WebSocketStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

export interface WebSocketMessage<T = unknown> {
  type: string
  payload: T
  timestamp?: string
}

export interface UseWebSocketOptions {
  immediate?: boolean
  autoReconnect?: boolean
  reconnectInterval?: number
  maxReconnectAttempts?: number
  heartbeatInterval?: number
  heartbeatMessage?: string
  protocols?: string | string[]
  onConnected?: (ws: WebSocket) => void
  onDisconnected?: (ws: WebSocket, event: CloseEvent) => void
  onError?: (ws: WebSocket, event: Event) => void
  onMessage?: (ws: WebSocket, event: MessageEvent) => void
}

export interface UseWebSocketReturn<T = unknown> {
  ws: Ref<WebSocket | null>
  status: Ref<WebSocketStatus>
  isConnected: ComputedRef<boolean>
  data: Ref<T | null>
  lastMessage: Ref<MessageEvent | null>
  error: Ref<Event | null>
  reconnectCount: Ref<number>
  open: () => void
  close: (code?: number, reason?: string) => void
  send: (data: string | object) => boolean
  sendMessage: <P = unknown>(type: string, payload: P) => boolean
}

function buildWsUrl(path: string): string {
  if (path.startsWith('ws://') || path.startsWith('wss://')) {
    return path
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const host = window.location.host
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${protocol}//${host}${normalizedPath}`
}

export function useWebSocket<T = unknown>(
  url: string,
  options: UseWebSocketOptions = {}
): UseWebSocketReturn<T> {
  const {
    immediate = true,
    autoReconnect = true,
    reconnectInterval = 3000,
    maxReconnectAttempts = 0,
    heartbeatInterval = 30000,
    heartbeatMessage = JSON.stringify({ type: 'ping' }),
    protocols,
    onConnected,
    onDisconnected,
    onError,
    onMessage,
  } = options

  const ws = ref<WebSocket | null>(null)
  const status = ref<WebSocketStatus>('disconnected')
  const data = ref<T | null>(null) as Ref<T | null>
  const lastMessage = ref<MessageEvent | null>(null)
  const error = ref<Event | null>(null)
  const reconnectCount = ref(0)

  const isConnected = computed(() => status.value === 'connected')

  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null
  let manualClose = false
  let retryCount = 0

  function clearTimers(): void {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer)
      heartbeatTimer = null
    }
  }

  function startHeartbeat(): void {
    if (heartbeatInterval <= 0) return
    heartbeatTimer = setInterval(() => {
      if (ws.value?.readyState === WebSocket.OPEN) {
        ws.value.send(heartbeatMessage)
      }
    }, heartbeatInterval)
  }

  function scheduleReconnect(): void {
    if (!autoReconnect || manualClose) return
    if (maxReconnectAttempts > 0 && retryCount >= maxReconnectAttempts) {
      console.warn(`WebSocket max reconnect attempts (${maxReconnectAttempts}) reached`)
      return
    }
    reconnectTimer = setTimeout(() => {
      retryCount++
      reconnectCount.value = retryCount
      console.log(`WebSocket reconnecting... (attempt ${retryCount})`)
      open()
    }, reconnectInterval)
  }

  function open(): void {
    if (ws.value) {
      ws.value.close()
    }
    clearTimers()
    manualClose = false
    status.value = 'connecting'
    error.value = null

    const fullUrl = buildWsUrl(url)

    try {
      ws.value = protocols ? new WebSocket(fullUrl, protocols) : new WebSocket(fullUrl)
    } catch (err) {
      status.value = 'error'
      error.value = err as Event
      scheduleReconnect()
      return
    }

    ws.value.onopen = () => {
      status.value = 'connected'
      retryCount = 0
      reconnectCount.value = 0
      startHeartbeat()
      onConnected?.(ws.value!)
    }

    ws.value.onclose = (event) => {
      status.value = 'disconnected'
      clearTimers()
      onDisconnected?.(ws.value!, event)
      if (!manualClose) {
        scheduleReconnect()
      }
    }

    ws.value.onerror = (event) => {
      status.value = 'error'
      error.value = event
      onError?.(ws.value!, event)
    }

    ws.value.onmessage = (event) => {
      lastMessage.value = event
      try {
        data.value = JSON.parse(event.data) as T
      } catch {
        data.value = event.data as T
      }
      onMessage?.(ws.value!, event)
    }
  }

  function close(code = 1000, reason = 'Manual close'): void {
    manualClose = true
    clearTimers()
    if (ws.value) {
      ws.value.close(code, reason)
      ws.value = null
    }
    status.value = 'disconnected'
  }

  function send(data: string | object): boolean {
    if (!ws.value || ws.value.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket is not connected')
      return false
    }
    const message = typeof data === 'string' ? data : JSON.stringify(data)
    ws.value.send(message)
    return true
  }

  function sendMessage<P = unknown>(type: string, payload: P): boolean {
    const message: WebSocketMessage<P> = {
      type,
      payload,
      timestamp: new Date().toISOString(),
    }
    return send(message)
  }

  if (immediate) {
    open()
  }

  onUnmounted(() => {
    close()
  })

  return {
    ws: ws as Ref<WebSocket | null>,
    status: readonly(status) as Ref<WebSocketStatus>,
    isConnected,
    data: data as Ref<T | null>,
    lastMessage: readonly(lastMessage) as Ref<MessageEvent | null>,
    error: readonly(error) as Ref<Event | null>,
    reconnectCount: readonly(reconnectCount) as Ref<number>,
    open,
    close,
    send,
    sendMessage,
  }
}

export interface ScrumClaudeEvent {
  type: 'file_change' | 'sync_complete' | 'connected' | 'error'
  payload: unknown
}

export interface FileChangePayload {
  event: 'add' | 'change' | 'unlink'
  path: string
  timestamp: string
}

export interface SyncCompletePayload {
  issueCount: number
  newEvents: string[]
}

export interface ConnectionPayload {
  scrumClaudeDir: string
  timestamp: string
}

export interface ErrorPayload {
  message: string
  error: string
}

export type FileChangeCallback = (payload: FileChangePayload) => void
export type SyncCompleteCallback = (payload: SyncCompletePayload) => void

export function useScrumClaudeSocket(options: Omit<UseWebSocketOptions, 'onMessage'> = {}) {
  const fileChanges = ref<FileChangePayload[]>([])
  const lastSync = ref<SyncCompletePayload | null>(null)
  const connectionInfo = ref<ConnectionPayload | null>(null)
  const lastError = ref<ErrorPayload | null>(null)

  // Callback subscribers
  const fileChangeCallbacks = ref<Set<FileChangeCallback>>(new Set())
  const syncCompleteCallbacks = ref<Set<SyncCompleteCallback>>(new Set())

  const wsReturn = useWebSocket<ScrumClaudeEvent>('/ws', {
    ...options,
    onMessage: (_ws, event) => {
      try {
        const message = JSON.parse(event.data) as ScrumClaudeEvent
        switch (message.type) {
          case 'file_change': {
            const payload = message.payload as FileChangePayload
            fileChanges.value = [payload, ...fileChanges.value.slice(0, 99)]
            // Notify all subscribers
            fileChangeCallbacks.value.forEach(callback => callback(payload))
            break
          }
          case 'sync_complete': {
            const payload = message.payload as SyncCompletePayload
            lastSync.value = payload
            // Notify all subscribers
            syncCompleteCallbacks.value.forEach(callback => callback(payload))
            break
          }
          case 'connected':
            connectionInfo.value = message.payload as ConnectionPayload
            break
          case 'error':
            lastError.value = message.payload as ErrorPayload
            break
        }
      } catch (err) {
        console.error('Failed to parse WebSocket message:', err)
      }
    },
  })

  function clearFileChanges(): void {
    fileChanges.value = []
  }

  function clearError(): void {
    lastError.value = null
  }

  /**
   * Subscribe to file change events
   * @returns Unsubscribe function
   */
  function onFileChange(callback: FileChangeCallback): () => void {
    fileChangeCallbacks.value.add(callback)
    return () => {
      fileChangeCallbacks.value.delete(callback)
    }
  }

  /**
   * Subscribe to sync complete events
   * @returns Unsubscribe function
   */
  function onSyncComplete(callback: SyncCompleteCallback): () => void {
    syncCompleteCallbacks.value.add(callback)
    return () => {
      syncCompleteCallbacks.value.delete(callback)
    }
  }

  return {
    ...wsReturn,
    fileChanges: readonly(fileChanges),
    lastSync: readonly(lastSync),
    connectionInfo: readonly(connectionInfo),
    lastError: readonly(lastError),
    clearFileChanges,
    clearError,
    onFileChange,
    onSyncComplete,
  }
}

export default useWebSocket

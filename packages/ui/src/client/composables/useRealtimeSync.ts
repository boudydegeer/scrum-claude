import { onMounted, onUnmounted } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { useScrumClaudeSocket, type FileChangePayload, type SyncCompletePayload } from './useWebSocket'
import { issueKeys } from './useIssues'
import { sprintKeys } from './useSprints'
import { boardKeys } from './useBoard'

// Shared socket instance (singleton pattern)
let sharedSocket: ReturnType<typeof useScrumClaudeSocket> | null = null

/**
 * Get or create the shared WebSocket connection
 */
export function getSharedSocket() {
  if (!sharedSocket) {
    sharedSocket = useScrumClaudeSocket({
      immediate: true,
      autoReconnect: true,
      reconnectInterval: 3000,
    })
  }
  return sharedSocket
}

/**
 * Composable that syncs Vue Query cache with real-time file changes
 * Should be used at the app root level (App.vue) to ensure global synchronization
 */
export function useRealtimeSync() {
  const queryClient = useQueryClient()
  const socket = getSharedSocket()

  let unsubscribeFileChange: (() => void) | null = null
  let unsubscribeSyncComplete: (() => void) | null = null

  const handleFileChange = (data: FileChangePayload) => {
    const { path, event } = data

    console.log(`[RealtimeSync] File ${event}: ${path}`)

    // Invalidate relevant queries based on what changed
    if (path.includes('issues') || path.includes('.scrum')) {
      queryClient.invalidateQueries({ queryKey: issueKeys.all })
      queryClient.invalidateQueries({ queryKey: boardKeys.all })
    }

    if (path.includes('sprints')) {
      queryClient.invalidateQueries({ queryKey: sprintKeys.all })
    }

    // For backlog changes
    if (path.includes('backlog')) {
      queryClient.invalidateQueries({ queryKey: issueKeys.backlog() })
    }
  }

  const handleSyncComplete = (data: SyncCompletePayload) => {
    console.log(`[RealtimeSync] Sync complete: ${data.issueCount} issues, ${data.newEvents.length} new events`)

    // On full sync, invalidate all relevant queries
    if (data.newEvents.length > 0) {
      queryClient.invalidateQueries({ queryKey: issueKeys.all })
      queryClient.invalidateQueries({ queryKey: boardKeys.all })
      queryClient.invalidateQueries({ queryKey: sprintKeys.all })
    }
  }

  onMounted(() => {
    unsubscribeFileChange = socket.onFileChange(handleFileChange)
    unsubscribeSyncComplete = socket.onSyncComplete(handleSyncComplete)
  })

  onUnmounted(() => {
    unsubscribeFileChange?.()
    unsubscribeSyncComplete?.()
  })

  return {
    socket,
    handleFileChange,
    handleSyncComplete,
  }
}

export default useRealtimeSync

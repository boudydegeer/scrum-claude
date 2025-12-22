import { computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useApi } from './useApi'

export interface BoardState {
  projectId: string
  projectNumber: number
  owner: string
  issues: ProjectIssue[]
  lastPolled: string
}

export interface ProjectIssue {
  id: string
  number: number
  title: string
  status: string
  assignee?: string
  labels: string[]
  estimate?: number
  priority?: string
  sprint?: number | null
  updatedAt: string
  description?: string
}

export interface WorkflowConfig {
  statuses: Record<string, { transitions: string[] }>
}

export const boardKeys = {
  all: ['board'] as const,
  state: () => [...boardKeys.all, 'state'] as const,
  workflow: () => [...boardKeys.all, 'workflow'] as const,
}

export function useBoard() {
  const api = useApi()
  const queryClient = useQueryClient()

  const boardQuery = useQuery({
    queryKey: boardKeys.state(),
    queryFn: async (): Promise<BoardState> => {
      const response = await api.get<BoardState>('/board')
      return response.data
    },
  })

  const workflowQuery = useQuery({
    queryKey: boardKeys.workflow(),
    queryFn: async (): Promise<WorkflowConfig> => {
      const response = await api.get<WorkflowConfig>('/workflow')
      return response.data
    },
  })

  const syncMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post<{ issueCount: number; newEvents: unknown[] }>('/board/sync')
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: boardKeys.all })
    },
  })

  const issues = computed(() => boardQuery.data.value?.issues ?? [])
  const statuses = computed(() => Object.keys(workflowQuery.data.value?.statuses ?? {}))

  const issuesByStatus = computed(() => {
    const grouped: Record<string, ProjectIssue[]> = {}
    for (const issue of issues.value) {
      if (!grouped[issue.status]) {
        grouped[issue.status] = []
      }
      grouped[issue.status].push(issue)
    }
    return grouped
  })

  return {
    board: boardQuery.data,
    workflow: workflowQuery.data,
    issues,
    statuses,
    issuesByStatus,
    isLoading: boardQuery.isLoading,
    error: boardQuery.error,
    sync: syncMutation.mutate,
    isSyncing: syncMutation.isPending,
    refetch: boardQuery.refetch,
    invalidate: () => queryClient.invalidateQueries({ queryKey: boardKeys.all }),
  }
}

export default useBoard

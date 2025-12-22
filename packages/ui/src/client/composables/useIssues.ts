import { computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { toast } from 'vue-sonner'
import { useApi } from './useApi'
import { boardKeys, type ProjectIssue } from './useBoard'

export interface CreateIssueInput {
  title: string
  description?: string
  status?: string
  labels?: string[]
  estimate?: number
  priority?: string
  sprint?: number | null
  assignee?: string
}

export const issueKeys = {
  all: ['issues'] as const,
  list: () => [...issueKeys.all, 'list'] as const,
  detail: (id: number) => [...issueKeys.all, 'detail', id] as const,
  backlog: () => [...issueKeys.all, 'backlog'] as const,
}

export function useIssues() {
  const api = useApi()
  const queryClient = useQueryClient()

  const issuesQuery = useQuery({
    queryKey: issueKeys.list(),
    queryFn: async (): Promise<ProjectIssue[]> => {
      const response = await api.get<ProjectIssue[]>('/issues')
      return response.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (input: CreateIssueInput): Promise<ProjectIssue> => {
      const response = await api.post<ProjectIssue>('/issues', input)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: issueKeys.all })
      queryClient.invalidateQueries({ queryKey: boardKeys.all })
      toast.success('Issue created successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to create issue: ${error.message}`)
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ number, updates }: { number: number; updates: Partial<ProjectIssue> }): Promise<ProjectIssue> => {
      const response = await api.patch<ProjectIssue>(`/issues/${number}`, updates)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: issueKeys.all })
      queryClient.invalidateQueries({ queryKey: boardKeys.all })
      toast.success('Issue updated successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to update issue: ${error.message}`)
    },
  })

  const moveMutation = useMutation({
    mutationFn: async ({ number, status }: { number: number; status: string }): Promise<void> => {
      await api.post(`/issues/${number}/move`, { status })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: issueKeys.all })
      queryClient.invalidateQueries({ queryKey: boardKeys.all })
    },
    onError: (error: Error) => {
      toast.error(`Failed to move issue: ${error.message}`)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (number: number): Promise<void> => {
      await api.delete(`/issues/${number}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: issueKeys.all })
      queryClient.invalidateQueries({ queryKey: boardKeys.all })
      toast.success('Issue deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete issue: ${error.message}`)
    },
  })

  const assignSprintMutation = useMutation({
    mutationFn: async ({ number, sprint }: { number: number; sprint: number | null }): Promise<void> => {
      await api.post(`/issues/${number}/assign-sprint`, { sprint })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: issueKeys.all })
      queryClient.invalidateQueries({ queryKey: boardKeys.all })
      toast.success('Sprint assignment updated')
    },
    onError: (error: Error) => {
      toast.error(`Failed to assign sprint: ${error.message}`)
    },
  })

  return {
    issues: computed(() => issuesQuery.data.value ?? []),
    isLoading: issuesQuery.isLoading,
    error: issuesQuery.error,
    create: createMutation.mutate,
    createAsync: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    update: updateMutation.mutate,
    updateAsync: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    move: moveMutation.mutate,
    moveAsync: moveMutation.mutateAsync,
    isMoving: moveMutation.isPending,
    delete: deleteMutation.mutate,
    deleteAsync: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    assignSprint: assignSprintMutation.mutate,
    assignSprintAsync: assignSprintMutation.mutateAsync,
    refetch: issuesQuery.refetch,
  }
}

export function useIssue(issueNumber: number) {
  const api = useApi()

  const issueQuery = useQuery({
    queryKey: issueKeys.detail(issueNumber),
    queryFn: async (): Promise<ProjectIssue> => {
      const response = await api.get<ProjectIssue>(`/issues/${issueNumber}`)
      return response.data
    },
    enabled: !!issueNumber,
  })

  return {
    issue: computed(() => issueQuery.data.value),
    isLoading: issueQuery.isLoading,
    error: issueQuery.error,
    refetch: issueQuery.refetch,
  }
}

export function useBacklog() {
  const api = useApi()

  const backlogQuery = useQuery({
    queryKey: issueKeys.backlog(),
    queryFn: async (): Promise<ProjectIssue[]> => {
      const response = await api.get<ProjectIssue[]>('/backlog')
      return response.data
    },
  })

  return {
    issues: computed(() => backlogQuery.data.value ?? []),
    isLoading: backlogQuery.isLoading,
    error: backlogQuery.error,
    refetch: backlogQuery.refetch,
  }
}

export default useIssues

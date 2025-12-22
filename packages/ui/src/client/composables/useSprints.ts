import { computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { toast } from 'vue-sonner'
import { useApi } from './useApi'
import { boardKeys, type ProjectIssue } from './useBoard'

export interface Sprint {
  number: number
  name: string
  goal?: string
  startDate: string
  endDate: string
  status: 'planning' | 'active' | 'completed'
  velocity?: {
    committed: number
    completed: number
  }
}

export interface CreateSprintInput {
  name: string
  goal?: string
  startDate: string
  endDate: string
  status?: 'planning' | 'active' | 'completed'
}

export const sprintKeys = {
  all: ['sprints'] as const,
  list: () => [...sprintKeys.all, 'list'] as const,
  detail: (number: number) => [...sprintKeys.all, 'detail', number] as const,
  issues: (number: number) => [...sprintKeys.all, 'issues', number] as const,
}

export function useSprints() {
  const api = useApi()
  const queryClient = useQueryClient()

  const sprintsQuery = useQuery({
    queryKey: sprintKeys.list(),
    queryFn: async (): Promise<Sprint[]> => {
      const response = await api.get<Sprint[]>('/sprints')
      return response.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (input: CreateSprintInput): Promise<Sprint> => {
      const response = await api.post<Sprint>('/sprints', input)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sprintKeys.all })
      toast.success('Sprint created successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to create sprint: ${error.message}`)
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ number, updates }: { number: number; updates: Partial<Sprint> }): Promise<Sprint> => {
      const response = await api.patch<Sprint>(`/sprints/${number}`, updates)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sprintKeys.all })
      toast.success('Sprint updated successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to update sprint: ${error.message}`)
    },
  })

  const sprints = computed(() => sprintsQuery.data.value ?? [])
  const activeSprint = computed(() => sprints.value.find(s => s.status === 'active'))
  const plannedSprints = computed(() => sprints.value.filter(s => s.status === 'planning'))
  const completedSprints = computed(() => sprints.value.filter(s => s.status === 'completed'))

  return {
    sprints,
    activeSprint,
    plannedSprints,
    completedSprints,
    isLoading: sprintsQuery.isLoading,
    error: sprintsQuery.error,
    create: createMutation.mutate,
    createAsync: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    update: updateMutation.mutate,
    updateAsync: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    refetch: sprintsQuery.refetch,
  }
}

export function useSprint(sprintNumber: number) {
  const api = useApi()

  const sprintQuery = useQuery({
    queryKey: sprintKeys.detail(sprintNumber),
    queryFn: async (): Promise<Sprint> => {
      const response = await api.get<Sprint>(`/sprints/${sprintNumber}`)
      return response.data
    },
    enabled: !!sprintNumber,
  })

  const issuesQuery = useQuery({
    queryKey: sprintKeys.issues(sprintNumber),
    queryFn: async (): Promise<ProjectIssue[]> => {
      const response = await api.get<ProjectIssue[]>(`/sprints/${sprintNumber}/issues`)
      return response.data
    },
    enabled: !!sprintNumber,
  })

  return {
    sprint: computed(() => sprintQuery.data.value),
    issues: computed(() => issuesQuery.data.value ?? []),
    isLoading: sprintQuery.isLoading,
    error: sprintQuery.error,
    refetch: () => {
      sprintQuery.refetch()
      issuesQuery.refetch()
    },
  }
}

export default useSprints

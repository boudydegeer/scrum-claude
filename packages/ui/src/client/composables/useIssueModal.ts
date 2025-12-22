import { ref, computed, shallowRef } from 'vue'
import type { ProjectIssue } from './useBoard'

export interface IssueFormData {
  number?: number
  title: string
  description: string
  status: string
  priority: string
  estimate?: number
  labels: string[]
  assignee?: string
  sprint?: number | null
}

const isOpen = ref(false)
const mode = ref<'create' | 'edit'>('create')
const currentIssue = shallowRef<ProjectIssue | null>(null)

const formData = ref<IssueFormData>({
  title: '',
  description: '',
  status: 'Backlog',
  priority: 'medium',
  estimate: undefined,
  labels: [],
  assignee: undefined,
  sprint: null
})

const fibonacciPoints = [1, 2, 3, 5, 8, 13, 21]

const isEditMode = computed(() => mode.value === 'edit')
const isCreateMode = computed(() => mode.value === 'create')

function openCreate(defaultValues?: Partial<IssueFormData>) {
  mode.value = 'create'
  currentIssue.value = null
  formData.value = {
    title: '',
    description: '',
    status: 'Backlog',
    priority: 'medium',
    estimate: undefined,
    labels: [],
    assignee: undefined,
    sprint: null,
    ...defaultValues
  }
  isOpen.value = true
}

function openEdit(issue: ProjectIssue) {
  mode.value = 'edit'
  currentIssue.value = issue
  formData.value = {
    number: issue.number,
    title: issue.title,
    description: issue.description || '',
    status: issue.status,
    priority: issue.priority || 'medium',
    estimate: issue.estimate,
    labels: issue.labels || [],
    assignee: issue.assignee,
    sprint: issue.sprint
  }
  isOpen.value = true
}

function close() {
  isOpen.value = false
  currentIssue.value = null
}

export function useIssueModal() {
  return {
    isOpen,
    mode,
    currentIssue,
    formData,
    fibonacciPoints,
    isEditMode,
    isCreateMode,
    openCreate,
    openEdit,
    close
  }
}

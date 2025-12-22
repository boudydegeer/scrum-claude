<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui'
import { Button, Input, Textarea, Badge } from '@/components/ui'
import { useIssueModal } from '@/composables/useIssueModal'
import { useIssues } from '@/composables/useIssues'
import { useSprints } from '@/composables/useSprints'
import { marked } from 'marked'
import { X, Save, Trash2, Loader2 } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const {
  isOpen,
  mode,
  currentIssue,
  formData,
  fibonacciPoints,
  isEditMode,
  isCreateMode,
  close
} = useIssueModal()

const { create, update, delete: deleteIssue, isCreating, isUpdating, isDeleting } = useIssues()
const { sprints } = useSprints()

const descriptionTab = ref<'write' | 'preview'>('write')
const newLabel = ref('')

const isLoading = computed(() => isCreating.value || isUpdating.value || isDeleting.value)

const markdownPreview = computed(() => {
  if (!formData.value.description) return '<p class="text-muted-foreground">Nothing to preview</p>'
  return marked(formData.value.description)
})

const priorityOptions = [
  { value: 'highest', label: 'Highest', color: 'text-red-500' },
  { value: 'high', label: 'High', color: 'text-orange-500' },
  { value: 'medium', label: 'Medium', color: 'text-yellow-500' },
  { value: 'low', label: 'Low', color: 'text-blue-500' },
  { value: 'lowest', label: 'Lowest', color: 'text-gray-500' },
]

function addLabel() {
  const label = newLabel.value.trim()
  if (label && !formData.value.labels.includes(label)) {
    formData.value.labels.push(label)
    newLabel.value = ''
  }
}

function removeLabel(label: string) {
  formData.value.labels = formData.value.labels.filter(l => l !== label)
}

async function handleSave() {
  if (!formData.value.title.trim()) return

  if (isCreateMode.value) {
    await create({
      title: formData.value.title,
      description: formData.value.description,
      status: formData.value.status,
      priority: formData.value.priority,
      estimate: formData.value.estimate,
      labels: formData.value.labels,
      assignee: formData.value.assignee,
      sprint: formData.value.sprint
    })
  } else if (formData.value.number) {
    await update({
      number: formData.value.number,
      updates: {
        title: formData.value.title,
        description: formData.value.description,
        status: formData.value.status,
        priority: formData.value.priority,
        estimate: formData.value.estimate,
        labels: formData.value.labels,
        assignee: formData.value.assignee,
        sprint: formData.value.sprint
      }
    })
  }
  close()
}

async function handleDelete() {
  if (currentIssue.value?.number) {
    await deleteIssue(currentIssue.value.number)
    close()
  }
}

watch(isOpen, (open) => {
  if (open) descriptionTab.value = 'write'
})
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent class="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>
          {{ isCreateMode ? 'Create Issue' : `Edit #${currentIssue?.number}` }}
        </DialogTitle>
        <DialogDescription>
          {{ isCreateMode ? 'Create a new issue' : 'Update issue details' }}
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-4 py-4">
        <!-- Title -->
        <div class="space-y-2">
          <label class="text-sm font-medium">Title *</label>
          <Input v-model="formData.title" placeholder="Issue title" />
        </div>

        <!-- Description -->
        <div class="space-y-2">
          <label class="text-sm font-medium">Description</label>
          <div class="flex gap-2 mb-2">
            <button
              @click="descriptionTab = 'write'"
              :class="cn('px-3 py-1 text-sm rounded', descriptionTab === 'write' ? 'bg-primary text-primary-foreground' : 'bg-muted')"
            >Write</button>
            <button
              @click="descriptionTab = 'preview'"
              :class="cn('px-3 py-1 text-sm rounded', descriptionTab === 'preview' ? 'bg-primary text-primary-foreground' : 'bg-muted')"
            >Preview</button>
          </div>
          <Textarea
            v-if="descriptionTab === 'write'"
            v-model="formData.description"
            placeholder="Description (Markdown supported)"
            :rows="6"
          />
          <div
            v-else
            class="min-h-[150px] p-3 rounded-md border bg-muted/50 prose prose-sm dark:prose-invert max-w-none"
            v-html="markdownPreview"
          />
        </div>

        <!-- Priority & Status -->
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">Priority</label>
            <select v-model="formData.priority" class="w-full h-9 px-3 rounded-md border bg-background">
              <option v-for="p in priorityOptions" :key="p.value" :value="p.value">{{ p.label }}</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">Sprint</label>
            <select v-model="formData.sprint" class="w-full h-9 px-3 rounded-md border bg-background">
              <option :value="null">Backlog</option>
              <option v-for="s in sprints" :key="s.number" :value="s.number">{{ s.name }}</option>
            </select>
          </div>
        </div>

        <!-- Estimate -->
        <div class="space-y-2">
          <label class="text-sm font-medium">Estimate (Fibonacci)</label>
          <div class="flex gap-2">
            <button
              v-for="point in fibonacciPoints"
              :key="point"
              @click="formData.estimate = formData.estimate === point ? undefined : point"
              :class="cn(
                'w-10 h-10 rounded-full border-2 text-sm font-medium transition-all',
                formData.estimate === point
                  ? 'bg-primary border-primary text-primary-foreground'
                  : 'bg-background border-border hover:border-primary/50'
              )"
            >{{ point }}</button>
          </div>
        </div>

        <!-- Labels -->
        <div class="space-y-2">
          <label class="text-sm font-medium">Labels</label>
          <div class="flex flex-wrap gap-1 mb-2">
            <Badge v-for="label in formData.labels" :key="label" variant="secondary" class="gap-1">
              {{ label }}
              <button @click="removeLabel(label)"><X class="w-3 h-3" /></button>
            </Badge>
          </div>
          <div class="flex gap-2">
            <Input v-model="newLabel" placeholder="Add label" @keyup.enter="addLabel" class="flex-1" />
            <Button variant="secondary" @click="addLabel">Add</Button>
          </div>
        </div>
      </div>

      <DialogFooter class="flex justify-between">
        <div>
          <Button v-if="isEditMode" variant="destructive" @click="handleDelete" :disabled="isLoading">
            <Trash2 class="w-4 h-4 mr-2" />Delete
          </Button>
        </div>
        <div class="flex gap-2">
          <Button variant="ghost" @click="close" :disabled="isLoading">Cancel</Button>
          <Button @click="handleSave" :disabled="isLoading || !formData.title.trim()">
            <Loader2 v-if="isLoading" class="w-4 h-4 mr-2 animate-spin" />
            <Save v-else class="w-4 h-4 mr-2" />
            {{ isCreateMode ? 'Create' : 'Save' }}
          </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Input,
  Textarea
} from '@/components/ui'
import { useSprints, type CreateSprintInput } from '@/composables/useSprints'
import { Loader2, Calendar, Target, Zap } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

interface Props {
  open: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const { createAsync, isCreating } = useSprints()

// Form state
const formData = ref<CreateSprintInput>({
  name: '',
  goal: '',
  startDate: '',
  endDate: '',
})

// Reset form when modal opens
watch(() => props.open, (isOpen) => {
  if (isOpen) {
    // Default dates: start today, end in 2 weeks
    const today = new Date()
    const twoWeeksLater = new Date(today)
    twoWeeksLater.setDate(today.getDate() + 14)

    formData.value = {
      name: '',
      goal: '',
      startDate: formatDateForInput(today),
      endDate: formatDateForInput(twoWeeksLater),
    }
  }
})

// Format date for input[type="date"]
function formatDateForInput(date: Date): string {
  return date.toISOString().split('T')[0]
}

// Validation
const isValid = computed(() => {
  return (
    formData.value.name.trim() !== '' &&
    formData.value.startDate !== '' &&
    formData.value.endDate !== '' &&
    new Date(formData.value.endDate) >= new Date(formData.value.startDate)
  )
})

const dateError = computed(() => {
  if (formData.value.startDate && formData.value.endDate) {
    if (new Date(formData.value.endDate) < new Date(formData.value.startDate)) {
      return 'End date must be after start date'
    }
  }
  return null
})

// Handle form submission
async function handleSubmit() {
  if (!isValid.value) return

  try {
    await createAsync({
      name: formData.value.name.trim(),
      goal: formData.value.goal?.trim() || undefined,
      startDate: formData.value.startDate,
      endDate: formData.value.endDate,
    })
    toast.success('Sprint created successfully')
    emit('update:open', false)
  } catch (error) {
    toast.error('Failed to create sprint')
    console.error('Failed to create sprint:', error)
  }
}

function handleClose() {
  emit('update:open', false)
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-md">
      <DialogHeader>
        <DialogTitle class="flex items-center gap-2">
          <Zap class="w-5 h-5" />
          Create Sprint
        </DialogTitle>
        <DialogDescription>
          Plan a new sprint for your team
        </DialogDescription>
      </DialogHeader>

      <form @submit.prevent="handleSubmit" class="space-y-4 py-4">
        <!-- Sprint Name -->
        <div class="space-y-2">
          <label for="name" class="text-sm font-medium">
            Sprint Name <span class="text-destructive">*</span>
          </label>
          <Input
            id="name"
            v-model="formData.name"
            placeholder="e.g., Sprint 1 - User Authentication"
            :disabled="isCreating"
          />
        </div>

        <!-- Date Range -->
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-2">
            <label for="startDate" class="text-sm font-medium flex items-center gap-1">
              <Calendar class="w-4 h-4" />
              Start Date <span class="text-destructive">*</span>
            </label>
            <Input
              id="startDate"
              type="date"
              v-model="formData.startDate"
              :disabled="isCreating"
            />
          </div>
          <div class="space-y-2">
            <label for="endDate" class="text-sm font-medium flex items-center gap-1">
              <Calendar class="w-4 h-4" />
              End Date <span class="text-destructive">*</span>
            </label>
            <Input
              id="endDate"
              type="date"
              v-model="formData.endDate"
              :disabled="isCreating"
            />
          </div>
        </div>

        <!-- Date validation error -->
        <p v-if="dateError" class="text-sm text-destructive">
          {{ dateError }}
        </p>

        <!-- Sprint Goal -->
        <div class="space-y-2">
          <label for="goal" class="text-sm font-medium flex items-center gap-1">
            <Target class="w-4 h-4" />
            Sprint Goal
          </label>
          <Textarea
            id="goal"
            v-model="formData.goal"
            placeholder="What is the main objective of this sprint?"
            :rows="3"
            :disabled="isCreating"
          />
          <p class="text-xs text-muted-foreground">
            A clear goal helps the team stay focused during the sprint
          </p>
        </div>
      </form>

      <DialogFooter class="gap-2 sm:gap-0">
        <Button
          variant="ghost"
          @click="handleClose"
          :disabled="isCreating"
        >
          Cancel
        </Button>
        <Button
          @click="handleSubmit"
          :disabled="!isValid || isCreating"
        >
          <Loader2 v-if="isCreating" class="w-4 h-4 mr-2 animate-spin" />
          <Zap v-else class="w-4 h-4 mr-2" />
          Create Sprint
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DialogDescription } from 'radix-vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
  class?: string
}>()

const descriptionClasses = computed(() => cn('text-sm text-zinc-400', props.class))
</script>

<template>
  <DialogDescription :class="descriptionClasses">
    <slot />
  </DialogDescription>
</template>

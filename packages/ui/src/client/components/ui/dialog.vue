<script setup lang="ts">
import { DialogRoot } from 'radix-vue'

const props = withDefaults(defineProps<{
  open?: boolean
  defaultOpen?: boolean
  modal?: boolean
}>(), {
  open: undefined,
  defaultOpen: false,
  modal: true,
})

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()
</script>

<template>
  <DialogRoot
    :open="open"
    :default-open="defaultOpen"
    :modal="modal"
    @update:open="emit('update:open', $event)"
  >
    <slot />
  </DialogRoot>
</template>

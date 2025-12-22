<script setup lang="ts">
import { Toaster as Sonner } from 'vue-sonner'

withDefaults(defineProps<{
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center'
  expand?: boolean
  richColors?: boolean
  closeButton?: boolean
  duration?: number
}>(), {
  position: 'bottom-right',
  expand: false,
  richColors: true,
  closeButton: true,
  duration: 4000,
})
</script>

<template>
  <Sonner
    :position="position"
    :expand="expand"
    :rich-colors="richColors"
    :close-button="closeButton"
    :duration="duration"
    :toast-options="{
      classes: {
        toast: 'group toast group-[.toaster]:bg-zinc-900 group-[.toaster]:text-zinc-50 group-[.toaster]:border-zinc-800 group-[.toaster]:shadow-lg',
        description: 'group-[.toast]:text-zinc-400',
        actionButton: 'group-[.toast]:bg-indigo-600 group-[.toast]:text-zinc-50',
        cancelButton: 'group-[.toast]:bg-zinc-800 group-[.toast]:text-zinc-400',
        closeButton: 'group-[.toast]:bg-zinc-800 group-[.toast]:text-zinc-400 group-[.toast]:border-zinc-700',
        success: 'group-[.toaster]:bg-emerald-950 group-[.toaster]:border-emerald-800 group-[.toaster]:text-emerald-50',
        error: 'group-[.toaster]:bg-red-950 group-[.toaster]:border-red-800 group-[.toaster]:text-red-50',
        warning: 'group-[.toaster]:bg-amber-950 group-[.toaster]:border-amber-800 group-[.toaster]:text-amber-50',
        info: 'group-[.toaster]:bg-blue-950 group-[.toaster]:border-blue-800 group-[.toaster]:text-blue-50',
      },
    }"
    class="toaster group"
  />
</template>

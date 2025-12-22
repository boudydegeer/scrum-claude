<script setup lang="ts">
import { ref } from 'vue'
import { RouterView } from 'vue-router'
import { Toaster } from 'vue-sonner'
import Sidebar from './components/Sidebar.vue'
import Header from './components/Header.vue'
import { useRealtimeSync } from './composables/useRealtimeSync'

// Initialize real-time sync with WebSocket for automatic query invalidation
useRealtimeSync()

// Sidebar state
const sidebarCollapsed = ref(false)
</script>

<template>
  <Toaster richColors position="top-right" />
  <div class="flex h-screen bg-background text-foreground">
    <!-- Sidebar -->
    <Sidebar v-model:collapsed="sidebarCollapsed" />

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Header -->
      <Header />

      <!-- Page content -->
      <main class="flex-1 overflow-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style>
/* Scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: hsl(var(--muted));
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: hsl(var(--muted-foreground) / 0.5);
}

* {
  scrollbar-width: thin;
  scrollbar-color: hsl(var(--muted)) transparent;
}
</style>

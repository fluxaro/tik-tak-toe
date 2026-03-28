<script setup lang="ts">
defineProps<{
  canUndo: boolean
  gameOver: boolean
  isDark: boolean
}>()

const emit = defineEmits<{
  restart: []
  undo: []
  newMatch: []
}>()
</script>

<template>
  <div class="flex items-center gap-2 w-full">
    <!-- Undo -->
    <button
      @click="emit('undo')"
      :disabled="!canUndo"
      class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-[1.03] active:scale-[0.97]"
      :class="isDark
        ? 'bg-white/[0.06] hover:bg-white/[0.1] text-white/70 border border-white/[0.08]'
        : 'bg-black/[0.06] hover:bg-black/[0.1] text-black/70 border border-black/[0.08]'"
      aria-label="Undo move"
    >
      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
      </svg>
      Undo
    </button>

    <!-- Restart -->
    <button
      @click="emit('restart')"
      class="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 hover:scale-[1.02] active:scale-[0.98]"
      :class="isDark
        ? 'bg-white/[0.06] hover:bg-white/[0.1] text-white/70 border border-white/[0.08]'
        : 'bg-black/[0.06] hover:bg-black/[0.1] text-black/70 border border-black/[0.08]'"
      aria-label="Restart game"
    >
      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
      Restart
    </button>

    <!-- New Match -->
    <button
      @click="emit('newMatch')"
      class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-150 hover:scale-[1.03] active:scale-[0.97] bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-900/40"
      aria-label="New match"
    >
      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
      </svg>
      New
    </button>
  </div>
</template>

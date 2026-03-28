<script setup lang="ts">
import type { MatchRecord } from '../composables/useGameLogic'

defineProps<{
  history: MatchRecord[]
  isDark: boolean
}>()

function timeAgo(date: Date): string {
  const s = Math.floor((Date.now() - date.getTime()) / 1000)
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.floor(s/60)}m ago`
  return `${Math.floor(s/3600)}h ago`
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <h3 class="text-xs font-semibold uppercase tracking-widest"
      :class="isDark ? 'text-white/30' : 'text-black/30'"
    >Match History</h3>

    <div v-if="history.length === 0"
      class="text-xs text-center py-6"
      :class="isDark ? 'text-white/20' : 'text-black/20'"
    >
      No matches yet
    </div>

    <TransitionGroup name="history-list" tag="div" class="flex flex-col gap-1.5">
      <div
        v-for="match in history"
        :key="match.id"
        class="flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-150"
        :class="isDark ? 'bg-white/[0.04] border border-white/[0.06]' : 'bg-black/[0.04] border border-black/[0.06]'"
      >
        <div class="flex items-center gap-2.5">
          <span class="text-base">
            {{ match.winner === 'Draw' ? '🤝' : '🏆' }}
          </span>
          <div>
            <p class="text-xs font-semibold leading-tight"
              :class="isDark ? 'text-white/80' : 'text-black/80'"
            >{{ match.winner }}</p>
            <p class="text-[10px] leading-tight"
              :class="isDark ? 'text-white/30' : 'text-black/30'"
            >{{ match.moves }} moves · {{ match.duration }}s</p>
          </div>
        </div>
        <div class="text-right">
          <span class="text-[10px] px-1.5 py-0.5 rounded-md font-medium"
            :class="[
              match.mode === 'ai'
                ? 'bg-violet-500/20 text-violet-400'
                : isDark ? 'bg-white/10 text-white/40' : 'bg-black/10 text-black/40'
            ]"
          >{{ match.mode === 'ai' ? 'vs AI' : 'PvP' }}</span>
          <p class="text-[10px] mt-0.5"
            :class="isDark ? 'text-white/20' : 'text-black/20'"
          >{{ timeAgo(match.timestamp) }}</p>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.history-list-enter-active {
  transition: all 0.3s ease;
}
.history-list-enter-from {
  opacity: 0;
  transform: translateX(-12px);
}
.history-list-move {
  transition: transform 0.3s ease;
}
</style>

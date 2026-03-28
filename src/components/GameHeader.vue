<script setup lang="ts">
defineProps<{
  statusText: string
  isAIThinking: boolean
  winner: string | null
  isDraw: boolean
  isDark: boolean
  turnTimer: number
  timerEnabled: boolean
  timeLimit: number
}>()
</script>

<template>
  <div class="flex flex-col items-center gap-3 py-2">
    <!-- Logo -->
    <div class="flex items-center gap-2 mb-1">
      <span class="font-display font-bold text-2xl tracking-tight"
        style="font-family: 'Space Grotesk', sans-serif;"
        :class="isDark ? 'text-white' : 'text-surface-900'"
      >
        <span class="text-violet-400">X</span>
        <span :class="isDark ? 'text-white/40' : 'text-black/30'">·</span>
        <span class="text-emerald-400">O</span>
        <span :class="isDark ? 'text-white/20' : 'text-black/20'"> XO</span>
      </span>
    </div>

    <!-- Status pill -->
    <div
      class="relative flex items-center gap-2.5 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300"
      :class="[
        winner
          ? (winner === 'X' ? 'bg-violet-500/20 border border-violet-500/40 text-violet-300' : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300')
          : isDraw
            ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
            : isDark ? 'bg-white/[0.06] border border-white/[0.1] text-white/80' : 'bg-black/[0.06] border border-black/[0.1] text-black/70'
      ]"
    >
      <!-- AI thinking dots -->
      <span v-if="isAIThinking" class="flex gap-1 items-center">
        <span class="thinking-dot w-1.5 h-1.5 rounded-full bg-current inline-block" />
        <span class="thinking-dot w-1.5 h-1.5 rounded-full bg-current inline-block" />
        <span class="thinking-dot w-1.5 h-1.5 rounded-full bg-current inline-block" />
      </span>

      <!-- Win icon -->
      <span v-else-if="winner" class="text-base">🏆</span>
      <span v-else-if="isDraw" class="text-base">🤝</span>

      <span>{{ statusText }}</span>
    </div>

    <!-- Timer bar -->
    <div v-if="timerEnabled && !winner && !isDraw" class="w-full max-w-[280px]">
      <div class="flex justify-between text-xs mb-1"
        :class="isDark ? 'text-white/30' : 'text-black/30'"
      >
        <span>Turn timer</span>
        <span :class="turnTimer <= 5 ? 'text-red-400 font-semibold' : ''">{{ turnTimer }}s</span>
      </div>
      <div class="h-1 rounded-full overflow-hidden"
        :class="isDark ? 'bg-white/10' : 'bg-black/10'"
      >
        <div
          class="h-full rounded-full transition-all duration-1000"
          :class="turnTimer <= 5 ? 'bg-red-400' : 'bg-violet-400'"
          :style="{ width: `${(turnTimer / timeLimit) * 100}%` }"
        />
      </div>
    </div>
  </div>
</template>

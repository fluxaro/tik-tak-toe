<script setup lang="ts">
defineProps<{
  scores: { X: number; O: number; draws: number }
  scoreAnimating: { X: boolean; O: boolean; draws: boolean }
  playerNames: { X: string; O: string }
  currentPlayer: string
  winner: string | null
  isDraw: boolean
  isDark: boolean
  mode: string
}>()
</script>

<template>
  <div class="grid grid-cols-3 gap-2 w-full">
    <!-- X Score -->
    <div
      class="flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all duration-300"
      :class="[
        isDark ? 'bg-white/[0.04] border border-white/[0.07]' : 'bg-black/[0.04] border border-black/[0.07]',
        currentPlayer === 'X' && !winner && !isDraw ? 'ring-1 ring-violet-500/50' : '',
        winner === 'X' ? 'bg-violet-500/10 border-violet-500/30' : ''
      ]"
    >
      <span class="text-xs font-medium tracking-wide uppercase"
        :class="isDark ? 'text-white/40' : 'text-black/40'"
      >{{ playerNames.X }}</span>
      <span
        class="font-display font-bold text-2xl text-violet-400 transition-all"
        :class="scoreAnimating.X ? 'score-animate' : ''"
        style="font-family: 'Space Grotesk', sans-serif;"
      >{{ scores.X }}</span>
      <span class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-400">X</span>
    </div>

    <!-- Draws -->
    <div
      class="flex flex-col items-center gap-1.5 p-3 rounded-2xl"
      :class="[
        isDark ? 'bg-white/[0.04] border border-white/[0.07]' : 'bg-black/[0.04] border border-black/[0.07]',
        isDraw ? 'bg-amber-500/10 border-amber-500/30' : ''
      ]"
    >
      <span class="text-xs font-medium tracking-wide uppercase"
        :class="isDark ? 'text-white/40' : 'text-black/40'"
      >Draws</span>
      <span
        class="font-display font-bold text-2xl transition-all"
        :class="[isDark ? 'text-white/60' : 'text-black/60', scoreAnimating.draws ? 'score-animate' : '']"
        style="font-family: 'Space Grotesk', sans-serif;"
      >{{ scores.draws }}</span>
      <span class="text-[10px] font-medium px-2 py-0.5 rounded-full"
        :class="isDark ? 'bg-white/10 text-white/40' : 'bg-black/10 text-black/40'"
      >—</span>
    </div>

    <!-- O Score -->
    <div
      class="flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all duration-300"
      :class="[
        isDark ? 'bg-white/[0.04] border border-white/[0.07]' : 'bg-black/[0.04] border border-black/[0.07]',
        currentPlayer === 'O' && !winner && !isDraw ? 'ring-1 ring-emerald-500/50' : '',
        winner === 'O' ? 'bg-emerald-500/10 border-emerald-500/30' : ''
      ]"
    >
      <span class="text-xs font-medium tracking-wide uppercase"
        :class="isDark ? 'text-white/40' : 'text-black/40'"
      >{{ playerNames.O }}</span>
      <span
        class="font-display font-bold text-2xl text-emerald-400 transition-all"
        :class="scoreAnimating.O ? 'score-animate' : ''"
        style="font-family: 'Space Grotesk', sans-serif;"
      >{{ scores.O }}</span>
      <span class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
        {{ mode === 'ai' ? 'AI' : 'O' }}
      </span>
    </div>
  </div>
</template>

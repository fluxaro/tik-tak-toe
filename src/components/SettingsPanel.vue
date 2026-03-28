<script setup lang="ts">
import type { Difficulty } from '../composables/useAI'
import type { GameMode } from '../composables/useGameLogic'

const props = defineProps<{
  mode: GameMode
  difficulty: Difficulty
  playerNames: { X: string; O: string }
  isDark: boolean
  soundEnabled: boolean
  timerEnabled: boolean
  timeLimit: number
}>()

const emit = defineEmits<{
  'update:mode': [GameMode]
  'update:difficulty': [Difficulty]
  'update:playerNames': [{ X: string; O: string }]
  'update:isDark': [boolean]
  'update:soundEnabled': [boolean]
  'update:timerEnabled': [boolean]
  'update:timeLimit': [number]
  resetScores: []
}>()

const difficulties: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
  { value: 'impossible', label: '∞' },
]
</script>

<template>
  <div class="flex flex-col gap-4">
    <h3 class="text-xs font-semibold uppercase tracking-widest"
      :class="isDark ? 'text-white/30' : 'text-black/30'"
    >Settings</h3>

    <!-- Mode toggle -->
    <div class="flex flex-col gap-1.5">
      <label class="text-xs font-medium" :class="isDark ? 'text-white/50' : 'text-black/50'">Game Mode</label>
      <div class="flex gap-1.5 p-1 rounded-xl"
        :class="isDark ? 'bg-white/[0.05]' : 'bg-black/[0.05]'"
      >
        <button
          v-for="m in [{ v: 'pvp', l: 'vs Player' }, { v: 'ai', l: 'vs AI' }]"
          :key="m.v"
          @click="emit('update:mode', m.v as GameMode)"
          class="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
          :class="mode === m.v
            ? 'bg-violet-600 text-white shadow-md shadow-violet-900/40'
            : isDark ? 'text-white/50 hover:text-white/80' : 'text-black/50 hover:text-black/80'"
        >{{ m.l }}</button>
      </div>
    </div>

    <!-- AI Difficulty (only in AI mode) -->
    <Transition name="slide-fade">
      <div v-if="mode === 'ai'" class="flex flex-col gap-1.5">
        <label class="text-xs font-medium" :class="isDark ? 'text-white/50' : 'text-black/50'">AI Difficulty</label>
        <div class="grid grid-cols-4 gap-1 p-1 rounded-xl"
          :class="isDark ? 'bg-white/[0.05]' : 'bg-black/[0.05]'"
        >
          <button
            v-for="d in difficulties"
            :key="d.value"
            @click="emit('update:difficulty', d.value)"
            class="py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
            :class="difficulty === d.value
              ? (d.value === 'impossible' ? 'bg-red-600 text-white shadow-md' : 'bg-violet-600 text-white shadow-md shadow-violet-900/40')
              : isDark ? 'text-white/50 hover:text-white/80' : 'text-black/50 hover:text-black/80'"
          >{{ d.label }}</button>
        </div>
      </div>
    </Transition>

    <!-- Player names -->
    <div class="flex flex-col gap-2">
      <label class="text-xs font-medium" :class="isDark ? 'text-white/50' : 'text-black/50'">Player Names</label>
      <div class="flex gap-2">
        <div class="flex-1 relative">
          <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-violet-400">X</span>
          <input
            :value="playerNames.X"
            @input="emit('update:playerNames', { ...playerNames, X: ($event.target as HTMLInputElement).value })"
            class="w-full pl-7 pr-2 py-2 rounded-xl text-xs font-medium outline-none transition-all"
            :class="isDark
              ? 'bg-white/[0.06] border border-white/[0.1] text-white placeholder-white/20 focus:border-violet-500/50'
              : 'bg-black/[0.06] border border-black/[0.1] text-black placeholder-black/20 focus:border-violet-500/50'"
            placeholder="Player 1"
            maxlength="12"
          />
        </div>
        <div class="flex-1 relative" v-if="mode === 'pvp'">
          <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-400">O</span>
          <input
            :value="playerNames.O"
            @input="emit('update:playerNames', { ...playerNames, O: ($event.target as HTMLInputElement).value })"
            class="w-full pl-7 pr-2 py-2 rounded-xl text-xs font-medium outline-none transition-all"
            :class="isDark
              ? 'bg-white/[0.06] border border-white/[0.1] text-white placeholder-white/20 focus:border-emerald-500/50'
              : 'bg-black/[0.06] border border-black/[0.1] text-black placeholder-black/20 focus:border-emerald-500/50'"
            placeholder="Player 2"
            maxlength="12"
          />
        </div>
      </div>
    </div>

    <!-- Toggles row -->
    <div class="flex flex-col gap-2">
      <!-- Theme -->
      <div class="flex items-center justify-between">
        <span class="text-xs font-medium" :class="isDark ? 'text-white/50' : 'text-black/50'">Dark Mode</span>
        <button
          @click="emit('update:isDark', !isDark)"
          class="relative w-9 h-5 rounded-full transition-colors duration-200"
          :class="isDark ? 'bg-violet-600' : 'bg-black/20'"
          :aria-checked="isDark"
          role="switch"
        >
          <span class="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200"
            :class="isDark ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <!-- Sound -->
      <div class="flex items-center justify-between">
        <span class="text-xs font-medium" :class="isDark ? 'text-white/50' : 'text-black/50'">Sound</span>
        <button
          @click="emit('update:soundEnabled', !soundEnabled)"
          class="relative w-9 h-5 rounded-full transition-colors duration-200"
          :class="soundEnabled ? 'bg-violet-600' : isDark ? 'bg-white/10' : 'bg-black/20'"
          :aria-checked="soundEnabled"
          role="switch"
        >
          <span class="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200"
            :class="soundEnabled ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <!-- Timer -->
      <div class="flex items-center justify-between">
        <span class="text-xs font-medium" :class="isDark ? 'text-white/50' : 'text-black/50'">Turn Timer</span>
        <button
          @click="emit('update:timerEnabled', !timerEnabled)"
          class="relative w-9 h-5 rounded-full transition-colors duration-200"
          :class="timerEnabled ? 'bg-violet-600' : isDark ? 'bg-white/10' : 'bg-black/20'"
          :aria-checked="timerEnabled"
          role="switch"
        >
          <span class="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200"
            :class="timerEnabled ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <!-- Timer limit slider -->
      <Transition name="slide-fade">
        <div v-if="timerEnabled" class="flex items-center gap-2">
          <span class="text-xs" :class="isDark ? 'text-white/30' : 'text-black/30'">{{ timeLimit }}s</span>
          <input
            type="range" min="5" max="30" step="5"
            :value="timeLimit"
            @input="emit('update:timeLimit', Number(($event.target as HTMLInputElement).value))"
            class="flex-1 accent-violet-500 h-1 rounded-full"
          />
        </div>
      </Transition>
    </div>

    <!-- Reset scores -->
    <button
      @click="emit('resetScores')"
      class="w-full py-2 rounded-xl text-xs font-medium transition-all duration-150 hover:scale-[1.01] active:scale-[0.99]"
      :class="isDark
        ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20'
        : 'bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20'"
    >
      Reset Scores
    </button>
  </div>
</template>

<style scoped>
.slide-fade-enter-active, .slide-fade-leave-active {
  transition: all 0.2s ease;
}
.slide-fade-enter-from, .slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>

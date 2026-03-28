<script setup lang="ts">
import Square from './Square.vue'

const props = defineProps<{
  board: (string | null)[]
  winnerLine: number[] | null
  currentPlayer: string
  isDisabled: boolean
  isDark: boolean
}>()

const emit = defineEmits<{ move: [index: number] }>()
</script>

<template>
  <div class="relative w-full max-w-[420px] mx-auto">
    <!-- Ambient glow behind board -->
    <div class="absolute inset-0 rounded-3xl blur-3xl opacity-20 pointer-events-none"
      :class="currentPlayer === 'X' ? 'bg-violet-600' : 'bg-emerald-500'"
      style="transform: scale(0.85);"
    />

    <!-- Board -->
    <div
      class="relative grid gap-3 p-4 rounded-3xl"
      :class="isDark ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-black/[0.03] border border-black/[0.06]'"
      style="grid-template-columns: repeat(3, 1fr);"
      role="grid"
      aria-label="Tic-Tac-Toe board"
    >
      <Square
        v-for="(cell, i) in board"
        :key="i"
        :value="cell"
        :index="i"
        :isWinning="!!winnerLine && winnerLine.includes(i)"
        :isDisabled="isDisabled"
        :currentPlayer="currentPlayer"
        :isDark="isDark"
        @click="emit('move', i)"
      />
    </div>
  </div>
</template>

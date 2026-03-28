<script setup lang="ts">
defineProps<{
  value: string | null
  index: number
  isWinning: boolean
  isDisabled: boolean
  currentPlayer: string
  isDark: boolean
}>()

const emit = defineEmits<{ click: [index: number] }>()
</script>

<template>
  <button
    @click="emit('click', index)"
    :disabled="isDisabled || !!value"
    :aria-label="`Cell ${index + 1}: ${value ?? 'empty'}`"
    class="square-cell relative flex items-center justify-center rounded-2xl transition-all duration-200 select-none outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
    :class="[
      isDark
        ? 'bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07]'
        : 'bg-black/[0.04] hover:bg-black/[0.07] border border-black/[0.08]',
      isWinning ? (value === 'X' ? 'glow-x winning-cell' : 'glow-o winning-cell') : '',
      !value && !isDisabled ? 'cursor-pointer hover:scale-[1.03] active:scale-[0.97]' : 'cursor-default',
      value ? 'scale-100' : ''
    ]"
    style="aspect-ratio: 1;"
  >
    <!-- Hover ghost -->
    <span
      v-if="!value && !isDisabled"
      class="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-20 transition-opacity duration-150 text-4xl font-bold pointer-events-none"
      :class="currentPlayer === 'X' ? 'text-violet-400' : 'text-emerald-400'"
    >
      {{ currentPlayer }}
    </span>

    <!-- Value -->
    <span
      v-if="value"
      class="animate-pop font-display font-bold leading-none"
      :class="[
        value === 'X' ? 'text-violet-400' : 'text-emerald-400',
        isWinning ? 'glow-win' : ''
      ]"
      style="font-size: clamp(1.8rem, 5vw, 3rem); font-family: 'Space Grotesk', sans-serif;"
    >
      {{ value }}
    </span>

    <!-- Win overlay shimmer -->
    <span
      v-if="isWinning"
      class="absolute inset-0 rounded-2xl opacity-20 pointer-events-none"
      :class="value === 'X' ? 'bg-violet-400' : 'bg-emerald-400'"
    />
  </button>
</template>

<style scoped>
.winning-cell {
  animation: winPulse 1.2s ease-in-out infinite;
}
@keyframes winPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.06); }
}
</style>

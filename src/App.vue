<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import confetti from 'canvas-confetti'
import { useGameLogic } from './composables/useGameLogic'
import GameBoard from './components/GameBoard.vue'
import GameHeader from './components/GameHeader.vue'
import ScoreBoard from './components/ScoreBoard.vue'
import GameControls from './components/GameControls.vue'
import SettingsPanel from './components/SettingsPanel.vue'
import MatchHistory from './components/MatchHistory.vue'

const {
  board, currentPlayer, history, isAIThinking, gameOver,
  winnerLine, winner, isDraw, statusText,
  scores, scoreAnimating, matchHistory,
  mode, difficulty, playerNames, isDark, soundEnabled, timerEnabled, timeLimit,
  turnTimer,
  makeMove, undoMove, restartGame, resetScores
} = useGameLogic()

const showSettings = ref(false)
const showHistory = ref(false)
const confettiFired = ref(false)

// Confetti on win
watch(winner, (w) => {
  if (w && !confettiFired.value) {
    confettiFired.value = true
    const color = w === 'X' ? ['#a78bfa', '#7c3aed', '#c4b5fd'] : ['#34d399', '#059669', '#6ee7b7']
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.55 }, colors: color })
    setTimeout(() => {
      confetti({ particleCount: 60, spread: 100, origin: { y: 0.4 }, colors: color, angle: 60 })
      confetti({ particleCount: 60, spread: 100, origin: { y: 0.4 }, colors: color, angle: 120 })
    }, 300)
  }
})

watch([winner, isDraw], ([w, d]) => {
  if (!w && !d) confettiFired.value = false
})

function handleRestart() {
  confettiFired.value = false
  restartGame()
}

function handleNewMatch() {
  confettiFired.value = false
  restartGame()
}

// Keyboard support: 1-9 numpad layout
function handleKeydown(e: KeyboardEvent) {
  if (e.target instanceof HTMLInputElement) return
  const num = parseInt(e.key)
  if (num >= 1 && num <= 9) {
    // Map numpad layout (7=top-left, 1=bottom-left)
    const numpadMap: Record<number, number> = {
      7: 0, 8: 1, 9: 2,
      4: 3, 5: 4, 6: 5,
      1: 6, 2: 7, 3: 8
    }
    makeMove(numpadMap[num])
  }
  if (e.key === 'u' || e.key === 'U') undoMove()
  if (e.key === 'r' || e.key === 'R') handleRestart()
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))

const canUndo = computed(() => history.value.length > 0 && !gameOver.value && !isAIThinking.value)

const bgClass = computed(() =>
  isDark.value
    ? 'bg-[#0a0817] text-white'
    : 'bg-[#f0eeff] text-[#1a1730]'
)

const panelClass = computed(() =>
  isDark.value
    ? 'bg-white/[0.03] border border-white/[0.07]'
    : 'bg-black/[0.03] border border-black/[0.07]'
)
</script>

<template>
  <div
    class="min-h-screen w-full transition-colors duration-300 relative overflow-hidden"
    :class="bgClass"
    style="font-family: 'Plus Jakarta Sans', sans-serif;"
  >
    <!-- Background ambient orbs -->
    <div class="fixed inset-0 pointer-events-none overflow-hidden">
      <div class="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-[0.07] blur-[120px]"
        :class="isDark ? 'bg-violet-600' : 'bg-violet-400'"
      />
      <div class="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full opacity-[0.06] blur-[100px]"
        :class="isDark ? 'bg-emerald-600' : 'bg-emerald-400'"
      />
      <div class="absolute top-[40%] left-[50%] w-[300px] h-[300px] rounded-full opacity-[0.04] blur-[80px] -translate-x-1/2"
        :class="isDark ? 'bg-pink-600' : 'bg-pink-400'"
      />
    </div>

    <!-- Top nav bar -->
    <header class="relative z-10 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-xl flex items-center justify-center bg-violet-600 shadow-lg shadow-violet-900/40">
          <span class="text-white font-bold text-sm" style="font-family: 'Space Grotesk', sans-serif;">X</span>
        </div>
        <span class="font-semibold text-sm tracking-tight hidden sm:block"
          :class="isDark ? 'text-white/70' : 'text-black/60'"
          style="font-family: 'Space Grotesk', sans-serif;"
        >XOXO</span>
      </div>

      <div class="flex items-center gap-2">
        <!-- Keyboard hint -->
        <span class="hidden lg:flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg"
          :class="isDark ? 'text-white/20 bg-white/[0.04]' : 'text-black/30 bg-black/[0.04]'"
        >
          <kbd class="font-mono">1–9</kbd> to play · <kbd class="font-mono">U</kbd> undo · <kbd class="font-mono">R</kbd> restart
        </span>

        <!-- History toggle -->
        <button
          @click="showHistory = !showHistory"
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 hover:scale-[1.03] active:scale-[0.97]"
          :class="[
            showHistory
              ? 'bg-violet-600 text-white'
              : isDark ? 'bg-white/[0.06] text-white/60 border border-white/[0.08]' : 'bg-black/[0.06] text-black/60 border border-black/[0.08]'
          ]"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span class="hidden sm:inline">History</span>
        </button>

        <!-- Settings toggle -->
        <button
          @click="showSettings = !showSettings"
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 hover:scale-[1.03] active:scale-[0.97]"
          :class="[
            showSettings
              ? 'bg-violet-600 text-white'
              : isDark ? 'bg-white/[0.06] text-white/60 border border-white/[0.08]' : 'bg-black/[0.06] text-black/60 border border-black/[0.08]'
          ]"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span class="hidden sm:inline">Settings</span>
        </button>

        <!-- Theme quick toggle -->
        <button
          @click="isDark = !isDark"
          class="w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-150 hover:scale-[1.05] active:scale-[0.95]"
          :class="isDark ? 'bg-white/[0.06] text-white/60 border border-white/[0.08]' : 'bg-black/[0.06] text-black/60 border border-black/[0.08]'"
          :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        >
          <svg v-if="isDark" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <svg v-else class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        </button>
      </div>
    </header>

    <!-- Main layout -->
    <main class="relative z-10 max-w-7xl mx-auto px-4 pb-8">
      <div class="flex gap-4 items-start justify-center">

        <!-- LEFT PANEL: Settings -->
        <Transition name="panel-slide-left">
          <aside
            v-if="showSettings"
            class="hidden lg:block w-64 shrink-0 rounded-2xl p-5 sticky top-4"
            :class="panelClass"
          >
            <SettingsPanel
              :mode="mode"
              :difficulty="difficulty"
              :playerNames="playerNames"
              :isDark="isDark"
              :soundEnabled="soundEnabled"
              :timerEnabled="timerEnabled"
              :timeLimit="timeLimit"
              @update:mode="mode = $event"
              @update:difficulty="difficulty = $event"
              @update:playerNames="playerNames = $event"
              @update:isDark="isDark = $event"
              @update:soundEnabled="soundEnabled = $event"
              @update:timerEnabled="timerEnabled = $event"
              @update:timeLimit="timeLimit = $event"
              @resetScores="resetScores"
            />
          </aside>
        </Transition>

        <!-- CENTER: Game -->
        <div class="flex-1 max-w-[480px] flex flex-col gap-4 min-w-0">

          <!-- Header / status -->
          <GameHeader
            :statusText="statusText"
            :isAIThinking="isAIThinking"
            :winner="winner"
            :isDraw="isDraw"
            :isDark="isDark"
            :turnTimer="turnTimer"
            :timerEnabled="timerEnabled"
            :timeLimit="timeLimit"
          />

          <!-- Score -->
          <ScoreBoard
            :scores="scores"
            :scoreAnimating="scoreAnimating"
            :playerNames="playerNames"
            :currentPlayer="currentPlayer"
            :winner="winner"
            :isDraw="isDraw"
            :isDark="isDark"
            :mode="mode"
          />

          <!-- Board -->
          <GameBoard
            :board="board"
            :winnerLine="winnerLine"
            :currentPlayer="currentPlayer"
            :isDisabled="!!winner || isDraw || isAIThinking || (mode === 'ai' && currentPlayer === 'O')"
            :isDark="isDark"
            @move="makeMove"
          />

          <!-- Controls -->
          <GameControls
            :canUndo="canUndo"
            :gameOver="gameOver"
            :isDark="isDark"
            @restart="handleRestart"
            @undo="undoMove"
            @newMatch="handleNewMatch"
          />

          <!-- Mobile settings panel -->
          <Transition name="slide-fade">
            <div v-if="showSettings"
              class="lg:hidden rounded-2xl p-5"
              :class="panelClass"
            >
              <SettingsPanel
                :mode="mode"
                :difficulty="difficulty"
                :playerNames="playerNames"
                :isDark="isDark"
                :soundEnabled="soundEnabled"
                :timerEnabled="timerEnabled"
                :timeLimit="timeLimit"
                @update:mode="mode = $event"
                @update:difficulty="difficulty = $event"
                @update:playerNames="playerNames = $event"
                @update:isDark="isDark = $event"
                @update:soundEnabled="soundEnabled = $event"
                @update:timerEnabled="timerEnabled = $event"
                @update:timeLimit="timeLimit = $event"
                @resetScores="resetScores"
              />
            </div>
          </Transition>

          <!-- Mobile history panel -->
          <Transition name="slide-fade">
            <div v-if="showHistory"
              class="lg:hidden rounded-2xl p-5"
              :class="panelClass"
            >
              <MatchHistory :history="matchHistory" :isDark="isDark" />
            </div>
          </Transition>

          <!-- Win stats strip -->
          <div v-if="scores.X + scores.O + scores.draws > 0"
            class="flex items-center gap-3 px-4 py-3 rounded-2xl"
            :class="panelClass"
          >
            <span class="text-xs font-medium" :class="isDark ? 'text-white/30' : 'text-black/30'">Win rate</span>
            <div class="flex-1 h-2 rounded-full overflow-hidden flex gap-0.5"
              :class="isDark ? 'bg-white/[0.06]' : 'bg-black/[0.06]'"
            >
              <div
                class="h-full bg-violet-500 rounded-l-full transition-all duration-500"
                :style="{ width: `${(scores.X / (scores.X + scores.O + scores.draws)) * 100}%` }"
              />
              <div
                class="h-full bg-white/20 transition-all duration-500"
                :style="{ width: `${(scores.draws / (scores.X + scores.O + scores.draws)) * 100}%` }"
              />
              <div
                class="h-full bg-emerald-500 rounded-r-full transition-all duration-500"
                :style="{ width: `${(scores.O / (scores.X + scores.O + scores.draws)) * 100}%` }"
              />
            </div>
            <div class="flex items-center gap-2 text-[10px]">
              <span class="text-violet-400 font-semibold">{{ scores.X }}W</span>
              <span :class="isDark ? 'text-white/20' : 'text-black/20'">·</span>
              <span class="text-emerald-400 font-semibold">{{ scores.O }}W</span>
            </div>
          </div>
        </div>

        <!-- RIGHT PANEL: History -->
        <Transition name="panel-slide-right">
          <aside
            v-if="showHistory"
            class="hidden lg:block w-64 shrink-0 rounded-2xl p-5 sticky top-4 max-h-[80vh] overflow-y-auto"
            :class="panelClass"
          >
            <MatchHistory :history="matchHistory" :isDark="isDark" />
          </aside>
        </Transition>

      </div>
    </main>

    <!-- Footer -->
    <footer class="relative z-10 text-center pb-6">
      <p class="text-[11px]" :class="isDark ? 'text-white/15' : 'text-black/20'">
        XOXO · Built with Vue 3 + Tailwind
      </p>
    </footer>
  </div>
</template>

<style scoped>
.panel-slide-left-enter-active,
.panel-slide-left-leave-active,
.panel-slide-right-enter-active,
.panel-slide-right-leave-active {
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.panel-slide-left-enter-from,
.panel-slide-left-leave-to {
  opacity: 0;
  transform: translateX(-16px);
}
.panel-slide-right-enter-from,
.panel-slide-right-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.2s ease;
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>

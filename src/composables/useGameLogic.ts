import { ref, computed, watch } from 'vue'
import { useAI, type Difficulty } from './useAI'

export type GameMode = 'pvp' | 'ai'
export type Player = 'X' | 'O'

export interface MatchRecord {
  id: number
  winner: string
  moves: number
  duration: number
  mode: GameMode
  timestamp: Date
}

const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
]

export function useGameLogic() {
  const { getMove } = useAI()

  // Settings
  const mode = ref<GameMode>('pvp')
  const difficulty = ref<Difficulty>('hard')
  const playerNames = ref({ X: 'Player 1', O: 'Player 2' })
  const isDark = ref(true)
  const soundEnabled = ref(true)
  const timerEnabled = ref(false)
  const timeLimit = ref(15)

  // Game state
  const board = ref<(string | null)[]>(Array(9).fill(null))
  const currentPlayer = ref<Player>('X')
  const history = ref<(string | null)[][]>([])
  const isAIThinking = ref(false)
  const gameOver = ref(false)
  const matchStartTime = ref(Date.now())

  // Timer
  const turnTimer = ref(timeLimit.value)
  let timerInterval: ReturnType<typeof setInterval> | null = null

  // Scores
  const scores = ref({ X: 0, O: 0, draws: 0 })
  const scoreAnimating = ref({ X: false, O: false, draws: false })

  // Match history
  const matchHistory = ref<MatchRecord[]>([])
  let matchId = 0

  // Computed
  const winnerLine = computed(() => {
    for (const line of WIN_LINES) {
      const [a,b,c] = line
      if (board.value[a] && board.value[a] === board.value[b] && board.value[a] === board.value[c]) {
        return line
      }
    }
    return null
  })

  const winner = computed(() => {
    if (winnerLine.value) return board.value[winnerLine.value[0]] as Player
    return null
  })

  const isDraw = computed(() => !winner.value && board.value.every(c => c !== null))

  const statusText = computed(() => {
    if (isAIThinking.value) return 'AI is thinking...'
    if (winner.value) return `${playerNames.value[winner.value]} wins!`
    if (isDraw.value) return "It's a draw!"
    const name = playerNames.value[currentPlayer.value]
    return `${name}'s turn`
  })

  // Timer logic
  function startTimer() {
    if (!timerEnabled.value) return
    stopTimer()
    turnTimer.value = timeLimit.value
    timerInterval = setInterval(() => {
      turnTimer.value--
      if (turnTimer.value <= 0) {
        stopTimer()
        // Auto-pass turn on timeout
        switchPlayer()
      }
    }, 1000)
  }

  function stopTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null }
  }

  function switchPlayer() {
    currentPlayer.value = currentPlayer.value === 'X' ? 'O' : 'X'
    startTimer()
  }

  // Sound
  function playSound(type: 'place' | 'win' | 'draw') {
    if (!soundEnabled.value) return
    try {
      const ctx = new AudioContext()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)

      if (type === 'place') {
        osc.frequency.setValueAtTime(440, ctx.currentTime)
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1)
        gain.gain.setValueAtTime(0.15, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15)
        osc.start(); osc.stop(ctx.currentTime + 0.15)
      } else if (type === 'win') {
        osc.type = 'sine'
        osc.frequency.setValueAtTime(523, ctx.currentTime)
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1)
        osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2)
        gain.gain.setValueAtTime(0.2, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
        osc.start(); osc.stop(ctx.currentTime + 0.5)
      } else {
        osc.frequency.setValueAtTime(300, ctx.currentTime)
        gain.gain.setValueAtTime(0.1, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
        osc.start(); osc.stop(ctx.currentTime + 0.3)
      }
    } catch {}
  }

  function makeMove(index: number) {
    if (board.value[index] || gameOver.value || isAIThinking.value) return
    if (winner.value || isDraw.value) return

    history.value.push([...board.value])
    board.value[index] = currentPlayer.value
    playSound('place')

    if (winner.value || isDraw.value) {
      stopTimer()
      endGame()
      return
    }

    switchPlayer()

    if (mode.value === 'ai' && currentPlayer.value === 'O') {
      triggerAI()
    }
  }

  function triggerAI() {
    isAIThinking.value = true
    stopTimer()
    const delay = difficulty.value === 'easy' ? 400 : difficulty.value === 'medium' ? 600 : 800
    setTimeout(() => {
      const move = getMove([...board.value], difficulty.value)
      if (move !== -1) {
        history.value.push([...board.value])
        board.value[move] = 'O'
        playSound('place')
      }
      isAIThinking.value = false
      if (!winner.value && !isDraw.value) {
        currentPlayer.value = 'X'
        startTimer()
      } else {
        endGame()
      }
    }, delay)
  }

  function endGame() {
    gameOver.value = true
    const duration = Math.round((Date.now() - matchStartTime.value) / 1000)

    if (winner.value) {
      playSound('win')
      const w = winner.value
      scores.value[w]++
      scoreAnimating.value[w] = true
      setTimeout(() => { scoreAnimating.value[w] = false }, 500)
    } else if (isDraw.value) {
      playSound('draw')
      scores.value.draws++
      scoreAnimating.value.draws = true
      setTimeout(() => { scoreAnimating.value.draws = false }, 500)
    }

    matchHistory.value.unshift({
      id: ++matchId,
      winner: winner.value ? playerNames.value[winner.value] : 'Draw',
      moves: history.value.length,
      duration,
      mode: mode.value,
      timestamp: new Date()
    })
    if (matchHistory.value.length > 20) matchHistory.value.pop()
  }

  function undoMove() {
    if (history.value.length === 0 || gameOver.value) return
    // In AI mode, undo 2 moves (AI + player)
    const steps = mode.value === 'ai' && history.value.length >= 2 ? 2 : 1
    for (let i = 0; i < steps; i++) {
      if (history.value.length > 0) {
        board.value = history.value.pop()!
        if (i === steps - 1) currentPlayer.value = 'X'
      }
    }
  }

  function restartGame() {
    stopTimer()
    board.value = Array(9).fill(null)
    currentPlayer.value = 'X'
    history.value = []
    gameOver.value = false
    isAIThinking.value = false
    matchStartTime.value = Date.now()
    startTimer()
  }

  function resetScores() {
    scores.value = { X: 0, O: 0, draws: 0 }
    matchHistory.value = []
  }

  // Watch for game mode changes
  watch(mode, () => {
    restartGame()
    if (mode.value === 'ai') playerNames.value.O = 'AI'
    else playerNames.value.O = 'Player 2'
  })

  watch(timerEnabled, (v) => {
    if (v) startTimer()
    else stopTimer()
  })

  return {
    board, currentPlayer, history, isAIThinking, gameOver,
    winnerLine, winner, isDraw, statusText,
    scores, scoreAnimating, matchHistory,
    mode, difficulty, playerNames, isDark, soundEnabled, timerEnabled, timeLimit,
    turnTimer,
    makeMove, undoMove, restartGame, resetScores
  }
}

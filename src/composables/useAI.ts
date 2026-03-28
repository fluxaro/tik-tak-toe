export type Difficulty = 'easy' | 'medium' | 'hard' | 'impossible'
export type Board = (string | null)[]

const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
]

function checkWinner(board: Board): string | null {
  for (const [a,b,c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a]
  }
  return null
}

function getEmpty(board: Board): number[] {
  return board.map((v,i) => v === null ? i : -1).filter(i => i !== -1)
}

function minimax(board: Board, isMax: boolean, alpha: number, beta: number, depth: number): number {
  const winner = checkWinner(board)
  if (winner === 'O') return 10 - depth
  if (winner === 'X') return depth - 10
  const empty = getEmpty(board)
  if (empty.length === 0) return 0

  if (isMax) {
    let best = -Infinity
    for (const i of empty) {
      board[i] = 'O'
      best = Math.max(best, minimax(board, false, alpha, beta, depth + 1))
      board[i] = null
      alpha = Math.max(alpha, best)
      if (beta <= alpha) break
    }
    return best
  } else {
    let best = Infinity
    for (const i of empty) {
      board[i] = 'X'
      best = Math.min(best, minimax(board, true, alpha, beta, depth + 1))
      board[i] = null
      beta = Math.min(beta, best)
      if (beta <= alpha) break
    }
    return best
  }
}

function bestMove(board: Board): number {
  let best = -Infinity
  let move = -1
  for (const i of getEmpty(board)) {
    board[i] = 'O'
    const score = minimax(board, false, -Infinity, Infinity, 0)
    board[i] = null
    if (score > best) { best = score; move = i }
  }
  return move
}

function blockOrWin(board: Board, player: string): number {
  for (const [a,b,c] of WIN_LINES) {
    const line = [board[a], board[b], board[c]]
    const cells = [a,b,c]
    const count = line.filter(v => v === player).length
    const empty = line.findIndex(v => v === null)
    if (count === 2 && empty !== -1) return cells[empty]
  }
  return -1
}

export function useAI() {
  function getMove(board: Board, difficulty: Difficulty): number {
    const empty = getEmpty(board)
    if (empty.length === 0) return -1

    if (difficulty === 'easy') {
      return empty[Math.floor(Math.random() * empty.length)]
    }

    if (difficulty === 'medium') {
      // 50% chance random
      if (Math.random() < 0.5) return empty[Math.floor(Math.random() * empty.length)]
      const win = blockOrWin(board, 'O')
      if (win !== -1) return win
      const block = blockOrWin(board, 'X')
      if (block !== -1) return block
      return empty[Math.floor(Math.random() * empty.length)]
    }

    if (difficulty === 'hard') {
      const win = blockOrWin(board, 'O')
      if (win !== -1) return win
      const block = blockOrWin(board, 'X')
      if (block !== -1) return block
      if (board[4] === null) return 4
      const corners = [0,2,6,8].filter(i => board[i] === null)
      if (corners.length) return corners[Math.floor(Math.random() * corners.length)]
      return empty[Math.floor(Math.random() * empty.length)]
    }

    // impossible: full minimax
    return bestMove(board)
  }

  return { getMove }
}

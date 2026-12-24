import { useEffect, useState } from 'react'
import Confetti from './Confetti'

const EMOJIS = ['🐱', '🚀', '🌈', '⭐', '❤️', '🦋', '🎨', '🍕']

interface Card {
  id: number
  emoji: string
  flipped: boolean
  matched: boolean
}

/** Shuffle helper (Fisher–Yates). */
function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const a = copy[i] as T
    const b = copy[j] as T
    copy[i] = b
    copy[j] = a
  }
  return copy
}

function dealCards(): Card[] {
  return shuffle([...EMOJIS, ...EMOJIS]).map((emoji, id) => ({ id, emoji, flipped: false, matched: false }))
}

export default function MemoryMatch({ onWin }: { onWin: () => void }) {
  const [cards, setCards] = useState<Card[]>(dealCards)
  const [flippedIds, setFlippedIds] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [won, setWon] = useState(false)

  // Fire the win side effects once, when every pair is matched.
  useEffect(() => {
    if (cards.length > 0 && cards.every((c) => c.matched) && !won) {
      setWon(true)
      onWin()
    }
  }, [cards, won, onWin])

  const flip = (card: Card) => {
    if (won || card.flipped || card.matched || flippedIds.length === 2) return

    const nextCards = cards.map((c) => (c.id === card.id ? { ...c, flipped: true } : c))
    const nextFlipped = [...flippedIds, card.id]
    setCards(nextCards)
    setFlippedIds(nextFlipped)

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1)
      const [aId, bId] = nextFlipped
      const a = nextCards.find((c) => c.id === aId)
      const b = nextCards.find((c) => c.id === bId)
      if (a && b && a.emoji === b.emoji) {
        // Match! Keep both face up.
        setCards(nextCards.map((c) => (c.id === aId || c.id === bId ? { ...c, matched: true } : c)))
        setFlippedIds([])
      } else {
        // No match — flip back after a short pause.
        window.setTimeout(() => {
          setCards((prev) => prev.map((c) => (c.id === aId || c.id === bId ? { ...c, flipped: false } : c)))
          setFlippedIds([])
        }, 800)
      }
    }
  }

  const reset = () => {
    setCards(dealCards())
    setFlippedIds([])
    setMoves(0)
    setWon(false)
  }

  return (
    <div className="pz-game-area">
      {won && <Confetti />}
      <p className="pz-game-status">Moves: {moves}</p>
      <div className="pz-memory-grid">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            className={`pz-mcard ${card.flipped || card.matched ? 'pz-flipped' : ''} ${card.matched ? 'pz-matched' : ''}`}
            onClick={() => flip(card)}
            aria-label={card.flipped || card.matched ? `Card ${card.emoji}` : 'Hidden card'}
          >
            {card.flipped || card.matched ? card.emoji : '❔'}
          </button>
        ))}
      </div>
      {won ? (
        <>
          <p className="pz-win-msg">You won! 🎉</p>
          <button type="button" className="pz-btn pz-primary" onClick={reset}>
            Play Again
          </button>
        </>
      ) : (
        <p className="pz-game-status">Find all 8 matching pairs!</p>
      )}
    </div>
  )
}

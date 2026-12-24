import { useEffect, useRef, useState } from 'react'
import Confetti from './Confetti'

const BUBBLE_COLORS = ['#ff6ec7', '#9d4edd', '#ffd60a', '#a8edea', '#c7f0d8', '#ff9dd9']
const GAME_SECONDS = 30

interface Bubble {
  id: number
  left: number
  size: number
  color: string
  duration: number
}

let nextBubbleId = 1

function makeBubble(): Bubble {
  const colors = BUBBLE_COLORS
  const color = colors[Math.floor(Math.random() * colors.length)] ?? '#ff6ec7'
  const size = 44 + Math.random() * 36
  return {
    id: nextBubbleId++,
    left: 4 + Math.random() * 86, // percent
    size,
    color,
    duration: 4 + Math.random() * 4, // seconds to float up
  }
}

/**
 * Bubble Pop — bubbles rise from the bottom; tap/click to pop them.
 * 30-second timer, then a final score with Play Again.
 */
export default function BubblePop({ onWin }: { onWin: () => void }) {
  const [running, setRunning] = useState(false)
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS)
  const [showConfetti, setShowConfetti] = useState(false)
  const scoreRef = useRef(score)
  scoreRef.current = score

  // Spawner: add a bubble every ~650ms while playing.
  useEffect(() => {
    if (!running) return
    const spawn = window.setInterval(() => {
      setBubbles((prev) => [...prev.slice(-14), makeBubble()])
    }, 650)
    return () => window.clearInterval(spawn)
  }, [running])

  // Countdown timer.
  useEffect(() => {
    if (!running) return
    setTimeLeft(GAME_SECONDS)
    const tick = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setRunning(false)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => window.clearInterval(tick)
  }, [running])

  // When the round ends, celebrate good scores with confetti.
  useEffect(() => {
    if (!running && scoreRef.current > 0) {
      setShowConfetti(true)
      // The Game Winner badge needs a good round: 10+ bubbles popped.
      if (scoreRef.current >= 10) onWin()
      const timer = window.setTimeout(() => setShowConfetti(false), 2200)
      return () => window.clearTimeout(timer)
    }
  }, [running, onWin])

  const start = () => {
    setScore(0)
    setBubbles([])
    setRunning(true)
  }

  const pop = (id: number) => {
    setBubbles((prev) => prev.filter((b) => b.id !== id))
    setScore((s) => s + 1)
  }

  if (!running) {
    return (
      <div className="pz-game-area">
        {showConfetti && <Confetti />}
        {timeLeft === 0 ? (
          <>
            <p className="pz-game-status">Time's up! ⏰</p>
            <p className="pz-win-msg">Final score: {score} bubbles! 🫧</p>
          </>
        ) : (
          <p className="pz-game-desc">Bubbles float up — tap or click them before they escape! 30 seconds on the clock.</p>
        )}
        <button type="button" className="pz-btn pz-primary" onClick={start}>
          {timeLeft === 0 ? 'Play Again' : 'Play'}
        </button>
      </div>
    )
  }

  return (
    <div className="pz-bubble-area">
      <div className="pz-bubble-score">
        🫧 {score} · ⏰ {timeLeft}s
      </div>
      {bubbles.map((b) => (
        <button
          key={b.id}
          type="button"
          className="pz-bubble"
          style={{
            left: `${b.left}%`,
            width: b.size,
            height: b.size,
            background: `radial-gradient(circle at 35% 30%, #ffffffcc, ${b.color})`,
            animationDuration: `${b.duration}s`,
          }}
          onPointerDown={() => pop(b.id)}
          onAnimationEnd={() => setBubbles((prev) => prev.filter((x) => x.id !== b.id))}
          aria-label="Pop this bubble"
        />
      ))}
    </div>
  )
}

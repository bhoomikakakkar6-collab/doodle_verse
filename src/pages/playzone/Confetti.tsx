import { useEffect, useState } from 'react'

const CONFETTI_COLORS = ['#ff6ec7', '#9d4edd', '#ffd60a', '#a8edea', '#c7f0d8', '#ff9dd9']

interface Piece {
  id: number
  left: number
  delay: number
  color: string
}

/**
 * Simple CSS confetti burst — no libraries. Renders a handful of colored
 * pieces that fall through the container for ~1.5s, then cleans up.
 */
export default function Confetti() {
  const [pieces, setPieces] = useState<Piece[]>([])
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    setPieces(
      Array.from({ length: 40 }, (_, id) => ({
        id,
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        color: CONFETTI_COLORS[id % CONFETTI_COLORS.length] ?? '#ff6ec7',
      })),
    )
    const timer = window.setTimeout(() => setVisible(false), 2200)
    return () => window.clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div className="pz-confetti" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="pz-confetti-piece"
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

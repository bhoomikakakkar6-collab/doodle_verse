import { useCallback, useRef, useState } from 'react'

/** Badge ids awarded across the Play Zone. */
export type BadgeId = 'first-doodle' | 'game-winner' | 'gallery-star'

export interface BadgeDef {
  id: BadgeId
  emoji: string
  title: string
  hint: string
}

/** Static badge definitions shown in the "My Badges" row. */
export const BADGES: BadgeDef[] = [
  { id: 'first-doodle', emoji: '✏️', title: 'First Doodle', hint: 'Draw your first stroke' },
  { id: 'game-winner', emoji: '🏆', title: 'Game Winner', hint: 'Win any Play Zone game' },
  { id: 'gallery-star', emoji: '🌟', title: 'Gallery Star', hint: 'Add a drawing to the Gallery' },
]

/**
 * Session-only badge tracking (kept in React state — nothing is persisted
 * or sent anywhere). Awards each badge once and shows a short popup.
 */
export function useBadges() {
  const [unlocked, setUnlocked] = useState<Set<BadgeId>>(() => new Set())
  const [popup, setPopup] = useState<string | null>(null)
  const popupTimer = useRef<number | null>(null)

  const award = useCallback((id: BadgeId) => {
    setUnlocked((prev) => {
      if (prev.has(id)) return prev // each badge unlocks only once
      const next = new Set(prev)
      next.add(id)
      const badge = BADGES.find((b) => b.id === id)
      if (badge) {
        setPopup(`New badge unlocked! 🏆 ${badge.emoji} ${badge.title}`)
        if (popupTimer.current) window.clearTimeout(popupTimer.current)
        popupTimer.current = window.setTimeout(() => setPopup(null), 2800)
      }
      return next
    })
  }, [])

  return { unlocked, award, popup }
}

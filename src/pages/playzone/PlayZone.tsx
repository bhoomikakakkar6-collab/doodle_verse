import { useCallback, useState } from 'react'
import './playzone.css'
import DrawTab from './DrawTab'
import GamesTab from './GamesTab'
import ChallengesTab from './ChallengesTab'
import { BADGES, useBadges } from './useBadges'
import type { GalleryEntry } from './playzoneTypes'

type TabId = 'draw' | 'games' | 'challenges'

const TABS: { id: TabId; label: string }[] = [
  { id: 'draw', label: '🖌️ Draw' },
  { id: 'games', label: '🎮 Games' },
  { id: 'challenges', label: '🌟 Challenges' },
]

export default function PlayZone({ onAddToGallery }: { onAddToGallery: (entry: GalleryEntry) => void }) {
  const [tab, setTab] = useState<TabId>('draw')
  const { unlocked, award, popup } = useBadges()

  // Stable callbacks: their identity never changes across re-renders, so
  // games like Bubble Pop don't re-run their effects (e.g. replay confetti)
  // just because PlayZone re-rendered.
  const handleFirstStroke = useCallback(() => award('first-doodle'), [award])
  const handleGameWin = useCallback(() => award('game-winner'), [award])

  return (
    <section id="playzone" className="pz-section">
      <div className="pz-header">
        <h2>Play Zone 🎪</h2>
        <p className="pz-safety-note">🔒 Be kind and use only your first name 💜</p>
      </div>

      {/* My Badges — locked badges are greyed out */}
      <div className="pz-badges">
        {BADGES.map((badge) => (
          <div
            key={badge.id}
            className={`pz-badge ${unlocked.has(badge.id) ? 'pz-unlocked' : 'pz-locked'}`}
            title={badge.hint}
          >
            <span className="pz-badge-emoji">{badge.emoji}</span>
            <span>{badge.title}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="pz-tabs" role="tablist" aria-label="Play Zone activities">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`pz-tab-btn ${tab === t.id ? 'pz-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Active tab panel */}
      <div className="pz-panel">
        {tab === 'draw' && <DrawTab onFirstStroke={handleFirstStroke} onAddToGallery={onAddToGallery} />}
        {tab === 'games' && <GamesTab onWin={handleGameWin} />}
        {tab === 'challenges' && <ChallengesTab onGoDraw={() => setTab('draw')} />}
      </div>

      {/* Badge unlock popup */}
      {popup && (
        <div className="pz-badge-toast" role="status">
          {popup}
        </div>
      )}
    </section>
  )
}

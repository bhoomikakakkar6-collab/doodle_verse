import { useState } from 'react'
import MemoryMatch from './MemoryMatch'
import BubblePop from './BubblePop'
import ColorGuess from './ColorGuess'

const GAMES = [
  { id: 'memory', emoji: '🃏', title: 'Memory Match', desc: 'Flip cards and find all the matching pairs.' },
  { id: 'bubbles', emoji: '🫧', title: 'Bubble Pop', desc: 'Pop as many floating bubbles as you can in 30 seconds.' },
  { id: 'guess', emoji: '🎨', title: 'Color Guess', desc: 'Tap the color the word is written in — tricky and fun!' },
] as const

type GameId = (typeof GAMES)[number]['id']

export default function GamesTab({ onWin }: { onWin: () => void }) {
  const [activeGame, setActiveGame] = useState<GameId | null>(null)

  return (
    <div className="pz-games-grid">
      {GAMES.map((game) => (
        <div className="pz-game-card" key={game.id}>
          <div style={{ fontSize: 40 }}>{game.emoji}</div>
          <h3>{game.title}</h3>
          <p className="pz-game-desc">{game.desc}</p>
          {activeGame === game.id ? (
            <>
              {game.id === 'memory' && <MemoryMatch onWin={onWin} />}
              {game.id === 'bubbles' && <BubblePop onWin={onWin} />}
              {game.id === 'guess' && <ColorGuess onWin={onWin} />}
            </>
          ) : (
            <button type="button" className="pz-btn pz-primary" onClick={() => setActiveGame(game.id)}>
              ▶ Play
            </button>
          )}
        </div>
      ))}
    </div>
  )
}

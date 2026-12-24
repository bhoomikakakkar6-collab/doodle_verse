import { useState } from 'react'

const PROMPTS = [
  'Draw a happy robot',
  'Draw your dream treehouse',
  'Draw a dragon eating pizza',
  'Draw a cat astronaut',
  'Draw an ice cream mountain',
  'Draw a rainbow whale',
  'Draw your favorite animal as a superhero',
  'Draw a magical underwater castle',
  'Draw a monster made of donuts',
  'Draw a rocket shaped like a banana',
  'Draw a puppy having a tea party',
  'Draw a giant snail race',
]

/** Pick a random prompt different from the one currently shown. */
function nextPrompt(current?: string): string {
  let prompt = PROMPTS[Math.floor(Math.random() * PROMPTS.length)]!
  while (prompt === current) {
    prompt = PROMPTS[Math.floor(Math.random() * PROMPTS.length)]!
  }
  return prompt
}

export default function ChallengesTab({ onGoDraw }: { onGoDraw: () => void }) {
  const [prompt, setPrompt] = useState<string>(() => nextPrompt())
  const [promptKey, setPromptKey] = useState(0) // re-triggers the pop animation

  return (
    <div className="pz-challenge-card">
      <h3>🌟 Daily Doodle Challenge</h3>
      <p className="pz-prompt" key={promptKey}>
        {prompt}
      </p>
      <div className="pz-challenge-actions">
        <button
          type="button"
          className="pz-btn"
          onClick={() => {
            setPrompt(nextPrompt(prompt))
            setPromptKey((k) => k + 1)
          }}
        >
          🎲 New Prompt
        </button>
        <button type="button" className="pz-btn pz-primary" onClick={onGoDraw}>
          🖌️ Start Drawing
        </button>
      </div>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'

interface NamedColor {
  name: string
  hex: string
}

const COLORS: NamedColor[] = [
  { name: 'Pink', hex: '#ff6ec7' },
  { name: 'Purple', hex: '#7209b7' },
  { name: 'Mint', hex: '#8fd9d4' },
  { name: 'Yellow', hex: '#ffd60a' },
  { name: 'Green', hex: '#2fb47c' },
  { name: 'Orange', hex: '#ff9f43' },
]

const TOTAL_QUESTIONS = 10

interface Question {
  /** The word printed on screen (its meaning is a trap!). */
  word: NamedColor
  /** The color the word is painted in — this is the right answer. */
  answer: NamedColor
  options: NamedColor[]
}

function pickQuestion(): Question {
  const word = COLORS[Math.floor(Math.random() * COLORS.length)]!
  let answer = COLORS[Math.floor(Math.random() * COLORS.length)]!
  // The answer is the ink color, so make sure it differs from the word (classic Stroop).
  while (answer.name === word.name) {
    answer = COLORS[Math.floor(Math.random() * COLORS.length)]!
  }
  const others = COLORS.filter((c) => c.name !== answer.name)
  // 3 wrong options + the right one, shuffled.
  const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, 3)
  const options = [...shuffled, answer].sort(() => Math.random() - 0.5)
  return { word, answer, options }
}

/**
 * Color Guess — the word says one color but is painted in another;
 * tap the option matching the ink color. 10 questions, then a score.
 */
export default function ColorGuess({ onWin }: { onWin: () => void }) {
  const [question, setQuestion] = useState<Question>(pickQuestion)
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [shake, setShake] = useState(false)
  const [locked, setLocked] = useState(false) // stops double-taps during feedback
  const [done, setDone] = useState(false)
  const scoreRef = useRef(score)
  scoreRef.current = score

  // Advance to the next question shortly after an answer.
  useEffect(() => {
    if (!locked) return
    const timer = window.setTimeout(() => {
      if (index + 1 >= TOTAL_QUESTIONS) {
        setDone(true)
        if (scoreRef.current >= 7) onWin() // a great run counts as a win
      } else {
        setIndex((i) => i + 1)
        setQuestion(pickQuestion())
      }
      setLocked(false)
    }, 650)
    return () => window.clearTimeout(timer)
  }, [locked, index, onWin])

  const answer = (choice: NamedColor) => {
    if (locked || done) return
    setLocked(true)
    if (choice.name === question.answer.name) {
      setScore((s) => s + 1)
    } else {
      setShake(true) // gentle shake on a wrong answer
      window.setTimeout(() => setShake(false), 500)
    }
  }

  const reset = () => {
    setQuestion(pickQuestion())
    setIndex(0)
    setScore(0)
    setDone(false)
  }

  if (done) {
    return (
      <div className="pz-game-area">
        <p className="pz-win-msg">
          You scored {score} out of {TOTAL_QUESTIONS}! {score >= 7 ? 'Amazing! 🎉' : 'Nice try! 💪'}
        </p>
        <button type="button" className="pz-btn pz-primary" onClick={reset}>
          Play Again
        </button>
      </div>
    )
  }

  return (
    <div className={`pz-game-area ${shake ? 'pz-shake' : ''}`}>
      <p className="pz-game-status">
        Question {index + 1} of {TOTAL_QUESTIONS} · Score: {score}
      </p>
      <p className="pz-guess-word" style={{ color: question.answer.hex }}>
        {question.word.name}
      </p>
      <p className="pz-game-desc">Tap the color the word is written in — not what it says!</p>
      <div className="pz-guess-options">
        {question.options.map((option) => (
          <button
            key={option.name}
            type="button"
            className="pz-guess-btn"
            style={{ background: option.hex }}
            onClick={() => answer(option)}
          >
            {option.name}
          </button>
        ))}
      </div>
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import type { GalleryEntry } from './playzoneTypes'
import { isClean } from './wordFilter'

export interface DrawTabProps {
  onFirstStroke: () => void
  onAddToGallery: (entry: GalleryEntry) => void
}

/* ---------- Drawing model ---------- */

type DrawTool = 'brush' | 'rainbow' | 'eraser' | 'stamp'

interface Point {
  x: number
  y: number
}

/** One replayable action on the canvas (used for undo + redraw on resize).
 *  Background fills are NOT actions — the background color is plain state,
 *  so filling never paints over existing strokes. */
type Action =
  | { kind: 'stroke'; tool: 'brush' | 'rainbow' | 'eraser'; color: string; hue: number; size: number; points: Point[] }
  | { kind: 'stamp'; emoji: string; x: number; y: number; size: number }

const COLORS = [
  '#3a0a5e', '#7209b7', '#9d4edd', '#ff6ec7', '#ff9dd9',
  '#ffd60a', '#2fb47c', '#c7f0d8', '#a8edea', '#ff5252',
]

const STAMPS = ['⭐', '❤️', '🌈', '🦋', '🐱', '🚀']
const STAMP_SIZE = 52

/** Rainbow brush: hue advances a little with every point of the stroke. */
function rainbowColor(hue: number, step: number) {
  return `hsl(${(hue + step * 8) % 360}, 85%, 60%)`
}

/* ---------- Component ---------- */

export default function DrawTab({ onFirstStroke, onAddToGallery }: DrawTabProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const actionsRef = useRef<Action[]>([])
  const strokeRef = useRef<{ tool: 'brush' | 'rainbow' | 'eraser'; color: string; hue: number; size: number; points: Point[] } | null>(null)
  const firstStrokeDone = useRef(false)

  const [tool, setTool] = useState<DrawTool>('brush')
  const [color, setColor] = useState(COLORS[1] ?? '#7209b7')
  const [size, setSize] = useState(8)
  const [bgColor, setBgColor] = useState('#ffffff')
  const [stamp, setStamp] = useState(STAMPS[0] ?? '⭐')
  const [actionCount, setActionCount] = useState(0) // drives Undo disabled state
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [addedMsg, setAddedMsg] = useState(false)

  // Background color lives in state; redraw() always paints it first,
  // then every stroke/stamp on top — so a fill never erases artwork.
  const bgRef = useRef(bgColor)
  bgRef.current = bgColor

  /* ----- canvas painting helpers ----- */

  /** Draw a single stroke segment in the right color for the current tool.
   *  `step` is the segment index — the rainbow brush advances hue per segment. */
  const drawSegment = useCallback(
    (ctx: CanvasRenderingContext2D, action: { tool: 'brush' | 'rainbow' | 'eraser'; color: string; hue: number; size: number }, from: Point, to: Point, bg: string, step: number) => {
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = action.size
      ctx.strokeStyle =
        action.tool === 'eraser' ? bg : action.tool === 'rainbow' ? rainbowColor(action.hue, step) : action.color
      ctx.beginPath()
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
    },
    [],
  )

  /** Replay every action from a blank canvas (undo, clear, fill, resize). */
  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const dpr = window.devicePixelRatio || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const w = canvas.width / dpr
    const h = canvas.height / dpr

    // Background first, then every action on top.
    const bg = bgRef.current
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    for (const action of actionsRef.current) {
      if (action.kind === 'stamp') {
        ctx.font = `${action.size}px serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(action.emoji, action.x, action.y)
      } else {
        for (let i = 1; i < action.points.length; i++) {
          drawSegment(ctx, action, action.points[i - 1] as Point, action.points[i] as Point, bg, i - 1)
        }
        // Single tap = a dot
        if (action.points.length === 1) {
          const p = action.points[0] as Point
          ctx.fillStyle = action.tool === 'eraser' ? bg : action.tool === 'rainbow' ? rainbowColor(action.hue, 0) : action.color
          ctx.beginPath()
          ctx.arc(p.x, p.y, action.size / 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
  }, [drawSegment])

  /** Size the backing store to the element size (crisp on HiDPI screens). */
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0) return
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)
    redraw()
  }, [redraw])

  // Redraw after actions change; set up resize handling once.
  useEffect(() => {
    resizeCanvas()
    const onResize = () => resizeCanvas()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [resizeCanvas])

  useEffect(() => {
    redraw()
  }, [actionCount, bgColor, redraw])

  /* ----- pointer input (mouse + touch via Pointer Events) ----- */

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const commitStroke = (s: NonNullable<typeof strokeRef.current>) => {
    actionsRef.current = [...actionsRef.current, { kind: 'stroke', ...s }]
    setActionCount(actionsRef.current.length)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    const pos = getPos(e)

    if (tool === 'stamp') {
      actionsRef.current = [...actionsRef.current, { kind: 'stamp', emoji: stamp, x: pos.x, y: pos.y, size: STAMP_SIZE }]
      setActionCount(actionsRef.current.length)
      redraw()
      markFirstStroke()
      return
    }

    strokeRef.current = { tool, color, hue: Math.random() * 360, size, points: [pos] }
    const ctx = canvasRef.current?.getContext('2d')
    if (ctx) {
      // Draw a dot immediately so single taps show something.
      ctx.fillStyle = tool === 'eraser' ? bgColor : tool === 'rainbow' ? rainbowColor(strokeRef.current.hue, 0) : color
      ctx.beginPath()
      ctx.arc(pos.x, pos.y, size / 2, 0, Math.PI * 2)
      ctx.fill()
    }
    markFirstStroke()
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = strokeRef.current
    const ctx = canvasRef.current?.getContext('2d')
    if (!s || !ctx) return
    const prev = s.points[s.points.length - 1]
    if (!prev) return
    const pos = getPos(e)
    s.points.push(pos)
    drawSegment(ctx, s, prev, pos, bgColor, s.points.length - 2)
  }

  const handlePointerUp = () => {
    if (strokeRef.current) {
      commitStroke(strokeRef.current)
      strokeRef.current = null
    }
  }

  const markFirstStroke = () => {
    if (!firstStrokeDone.current) {
      firstStrokeDone.current = true
      onFirstStroke()
    }
  }

  /* ----- toolbar actions ----- */

  const undo = () => {
    actionsRef.current = actionsRef.current.slice(0, -1)
    setActionCount(actionsRef.current.length)
    redraw()
  }

  const clearCanvas = () => {
    if (window.confirm('Are you sure you want to clear your drawing?')) {
      actionsRef.current = []
      setActionCount(0)
      redraw()
    }
  }

  const fillBackground = () => {
    // Only repaints the background color. Existing strokes are kept because
    // redraw() paints the background underneath every stroke.
    setBgColor(color)
  }

  const savePng = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = (title.trim() || 'doodleverse-drawing') + '.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const addToGallery = () => {
    const canvas = canvasRef.current
    const safeTitle = title.trim()
    // First name only: keep the first word, capped length.
    const safeArtist = artist.trim().split(/\s+/)[0] ?? ''
    if (!canvas || !safeTitle || !safeArtist) {
      window.alert('Please write a title and your first name first!')
      return
    }
    // Kid-safety: reject unkind or inappropriate words before they appear.
    if (!isClean(safeTitle) || !isClean(safeArtist)) {
      window.alert('Please use kind words 💜')
      return
    }
    onAddToGallery({ title: safeTitle.slice(0, 30), artist: safeArtist.slice(0, 15), image: canvas.toDataURL('image/png') })
    setTitle('')
    setArtist('')
    setAddedMsg(true)
    window.setTimeout(() => setAddedMsg(false), 3000)
  }

  return (
    <div>
      {/* Canvas */}
      <div className="pz-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="pz-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      {/* Tools: brush / rainbow / eraser / fill */}
      <div className="pz-toolbar">
        <button type="button" className={`pz-btn ${tool === 'brush' ? 'pz-active' : ''}`} onClick={() => setTool('brush')}>
          🖌️ Brush
        </button>
        <button type="button" className={`pz-btn ${tool === 'rainbow' ? 'pz-active' : ''}`} onClick={() => setTool('rainbow')}>
          🌈 Rainbow Brush
        </button>
        <button type="button" className={`pz-btn ${tool === 'eraser' ? 'pz-active' : ''}`} onClick={() => setTool('eraser')}>
          🧽 Eraser
        </button>
        <button type="button" className="pz-btn" onClick={fillBackground}>
          🪣 Fill Background
        </button>
      </div>

      {/* 10 color swatches */}
      <div className="pz-swatches">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Pick color ${c}`}
            className={`pz-swatch ${color === c ? 'pz-swatch-active' : ''}`}
            style={{ background: c }}
            onClick={() => setColor(c)}
          />
        ))}
      </div>

      {/* Brush size */}
      <div className="pz-size-row">
        <span>Brush size:</span>
        <input
          type="range"
          className="pz-size-slider"
          min={2}
          max={40}
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
          aria-label="Brush size"
        />
        <span>{size}px</span>
      </div>

      {/* Emoji stamps */}
      <div className="pz-stamps">
        {STAMPS.map((s) => (
          <button
            key={s}
            type="button"
            className={`pz-stamp-btn ${tool === 'stamp' && stamp === s ? 'pz-active' : ''}`}
            onClick={() => {
              setStamp(s)
              setTool('stamp')
            }}
            aria-label={`Stamp ${s}`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Undo / Clear / Save */}
      <div className="pz-toolbar">
        <button type="button" className="pz-btn" onClick={undo} disabled={actionCount === 0}>
          ↩️ Undo
        </button>
        <button type="button" className="pz-btn" onClick={clearCanvas}>
          🗑️ Clear
        </button>
        <button type="button" className="pz-btn" onClick={savePng}>
          💾 Save as PNG
        </button>
      </div>

      {/* Add to Gallery */}
      <div className="pz-gallery-form">
        <input
          className="pz-input"
          placeholder="Give it a title…"
          value={title}
          maxLength={30}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Artwork title"
        />
        <input
          className="pz-input"
          placeholder="Your first name"
          value={artist}
          maxLength={15}
          onChange={(e) => setArtist(e.target.value)}
          aria-label="Your first name"
        />
        <button type="button" className="pz-btn pz-primary" onClick={addToGallery}>
          ➕ Add to Gallery
        </button>
        {addedMsg && <p className="pz-feedback">Added to the Gallery! 🎉 Scroll down to see it.</p>}
      </div>
    </div>
  )
}

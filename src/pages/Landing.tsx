import { useEffect, useState } from 'react'
import './landing/landing.css'
import PlayZone from './playzone/PlayZone'
import type { GalleryEntry } from './playzone/playzoneTypes'

const FEATURES = [
  {
    icon: '🎨',
    title: 'Unlimited Drawing',
    text: 'Use magical brushes and colors to create beautiful artwork. Your creativity has no limits!',
  },
  {
    icon: '👥',
    title: 'Share with Friends',
    text: 'Showcase your creations with the global DoodleVerse community and make new creative friends!',
  },
  {
    icon: '🏆',
    title: 'Win Badges',
    text: 'Complete challenges, earn achievements, and collect adorable badges for your profile!',
  },
  {
    icon: '🎓',
    title: 'Learn & Grow',
    text: 'Follow tutorials from amazing artists and improve your skills step by step!',
  },
]

const GALLERY = [
  { emoji: '🦄', title: 'Rainbow Unicorn Dream', artist: 'by PixiePaints, age 9', bg: '#ffe3f4' },
  { emoji: '🚀', title: 'Rocket to Candy Land', artist: 'by DoodleDan, age 11', bg: '#e3f4ff' },
  { emoji: '🐙', title: 'Disco Octopus', artist: 'by ArtZoe, age 12', bg: '#fff7d6' },
  { emoji: '🌿', title: 'Sleepy Jungle Cat', artist: 'by MarkerMax, age 10', bg: '#e6ffe9' },
  { emoji: '🏰', title: 'Cloud Castle Kingdom', artist: 'by SketchySofia, age 13', bg: '#f3e6ff' },
  { emoji: '🍕', title: 'Pizza Planet Adventure', artist: 'by CrayonKid, age 8', bg: '#ffe9e0' },
]

const STATS = [
  { number: '500K+', label: 'Young Artists' },
  { number: '2M+', label: 'Cool Creations' },
  { number: '100+', label: 'Countries' },
  { number: '24/7', label: 'Fun Times' },
]

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

export default function Landing() {
  const [toast, setToast] = useState<string | null>(null)
  // Drawings added from the Play Zone "Add to Gallery" button (page-only state).
  const [userArtworks, setUserArtworks] = useState<GalleryEntry[]>([])

  const addToGallery = (entry: GalleryEntry) => {
    setUserArtworks((prev) => [...prev, entry])
  }

  // Auto-hide the "Coming soon!" toast
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2500)
    return () => window.clearTimeout(timer)
  }, [toast])

  const comingSoon = (what: string) => setToast(`${what} — coming soon!`)

  return (
    <div className="doodle-page">
      {toast && (
        <div className="doodle-toast" role="status">
          {toast}
        </div>
      )}

      {/* 1. Navbar */}
      <nav>
        <div className="logo">🎨 DoodleVerse</div>
        <div className="nav-links">
          <a href="#features">Create</a>
          <a href="#playzone">Play</a>
          <a href="#gallery">Gallery</a>
          <a href="#community">Community</a>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => scrollToId('cta')}>
          Join Now
        </button>
      </nav>

      {/* 2. Hero */}
      <section className="hero">
        <h1>Create Magic, Share Joy! ✨</h1>
        <p>
          Welcome to DoodleVerse – the ultimate creative playground where kids &amp; teens turn
          imagination into amazing art. Draw, paint, create, and share with friends worldwide!
        </p>
        <div className="btn-group">
          <button type="button" className="btn btn-primary" onClick={() => scrollToId('cta')}>
            Start Creating Free
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => comingSoon('Watch Tutorial')}>
            Watch Tutorial
          </button>
        </div>
      </section>

      {/* 3. Features */}
      <section id="features" className="features">
        {FEATURES.map((feature) => (
          <div className="feature-card" key={feature.title}>
            <div className="feature-icon" role="img" aria-label={feature.title}>
              {feature.icon}
            </div>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </div>
        ))}
      </section>

      {/* 3b. Play Zone (Draw / Games / Challenges) */}
      <PlayZone onAddToGallery={addToGallery} />

      {/* 4. Gallery */}
      <section id="gallery" className="gallery">
        <h2 className="section-title">Amazing Art from Our Artists 🖼️</h2>
        <p className="section-subtitle">Fresh doodles from the DoodleVerse community every day!</p>
        <div className="gallery-grid">
          {[
            ...GALLERY.map((art) => ({
              key: art.title,
              title: art.title,
              artist: art.artist,
              emoji: art.emoji,
              bg: art.bg,
              image: null as string | null,
            })),
            ...userArtworks.map((art, i) => ({
              key: `user-${i}`,
              title: art.title,
              artist: `by ${art.artist}`,
              emoji: '',
              bg: '#ffffff',
              image: art.image as string | null,
            })),
          ].map((art) => (
            <div className="gallery-card" key={art.key}>
              {art.image ? (
                <img className="artwork artwork-img" src={art.image} alt={art.title} />
              ) : (
                <div className="artwork" style={{ background: art.bg }} role="img" aria-label={art.title}>
                  {art.emoji}
                </div>
              )}
              <h3>{art.title}</h3>
              <p className="artist">{art.artist}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Community */}
      <section id="community" className="community">
        <h2 className="section-title">Join Our Creative Community 💜</h2>
        <p>
          DoodleVerse is a safe, friendly space where young artists cheer each other on, join fun
          weekly challenges, and make friends around the world. Every doodle deserves a high-five!
        </p>
        <div className="btn-group">
          <button type="button" className="btn btn-primary" onClick={() => comingSoon('Join the Community')}>
            Join the Community
          </button>
        </div>
      </section>

      {/* 6. Stats */}
      <section className="stats">
        {STATS.map((stat) => (
          <div className="stat-box" key={stat.label}>
            <div className="stat-number">{stat.number}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* 7. CTA */}
      <section id="cta" className="cta-section">
        <h2>Ready to Doodle? 🚀</h2>
        <p>Join thousands of creative kids and teens. Free forever. Safe. Fun. No limits!</p>
        <div className="btn-group">
          <button type="button" className="btn btn-primary" onClick={() => comingSoon('Create Your Account')}>
            Create Your Account
          </button>
        </div>
      </section>

      {/* 8. Footer */}
      <footer>
        <p>
          © 2026 DoodleVerse | Made with 💜 for creative minds |{' '}
          <a href="#" onClick={(e) => { e.preventDefault(); comingSoon('Privacy') }}>Privacy</a>
          {' • '}
          <a href="#" onClick={(e) => { e.preventDefault(); comingSoon('Terms') }}>Terms</a>
        </p>
      </footer>
    </div>
  )
}

import { useState, useRef, useCallback, useEffect, memo } from 'react'
import {
  motion, AnimatePresence, LayoutGroup,
  useMotionValue, useTransform,
  animate as mAnimate,
} from 'framer-motion'
import { Shuffle, SkipBack, Play, Pause, SkipForward, Repeat, Volume2, ListMusic } from 'lucide-react'

// ── Album data — 500 entries generated from a real artist roster ───────────────

// Deterministic HSL palette: golden-angle hue rotation gives visually
// distinct colours across the full set without clashing neighbours.
const PHI = 137.508
function makeColors(idx) {
  const h1 = (idx * PHI) % 360
  const h2 = (h1 + 35)  % 360
  const h3 = (h1 + 190) % 360
  return [
    `hsl(${h1|0},55%,11%)`,
    `hsl(${h2|0},65%,42%)`,
    `hsl(${h3|0},75%,63%)`,
  ]
}

// Each artist entry: real albums first, generated ones fill the rest.
// All artist/album/label strings are real.
const ROSTER = [
  { artist:'The Midnight',       label:'The Midnight',          albums:['Monsters','Endless Summer','Kids','Horror Show','Heroes'] },
  { artist:'Tame Impala',        label:'Modular',               albums:['Currents','Lonerism','InnerSpeaker','The Slow Rush'] },
  { artist:'Khruangbin',         label:'Dead Oceans',           albums:['Con Todo El Mundo','The Universe Is Smiling Upon You','Mordechai','A La Sala'] },
  { artist:'Mac DeMarco',        label:'Captured Tracks',       albums:['Salad Days','2','Another One','This Old Dog','Here Comes the Cowboy'] },
  { artist:'Flume',              label:'Future Classic',        albums:['Skin','Flume','Palaces'] },
  { artist:'FKJ',                label:'Roche Musique',         albums:['French Kiwi Juice','Ylang Ylang','Vincent'] },
  { artist:'Bon Iver',           label:'Jagjaguwar',            albums:['For Emma, Forever Ago','Bon Iver','22, A Million','i,i'] },
  { artist:'Rex Orange County',  label:'Domino',                albums:['Pony','Who Cares?','Apricot Princess','Bcos U Will Never B Free'] },
  { artist:'Tyler, The Creator', label:'Columbia',              albums:['IGOR','Flower Boy','Wolf','Cherry Bomb','Call Me If You Get Lost','Chromakopia'] },
  { artist:'Radiohead',          label:'Parlophone',            albums:['OK Computer','The Bends','Kid A','Amnesiac','Hail to the Thief','In Rainbows','The King of Limbs','A Moon Shaped Pool'] },
  { artist:'SZA',                label:'TDE / RCA',             albums:['CTRL','SOS','Z'] },
  { artist:'Anderson .Paak',     label:'Aftermath',             albums:['Malibu','Ventura','Oxnard','Yes Lawd!'] },
  { artist:'Frank Ocean',        label:"Boys Don't Cry",        albums:['Blonde','Channel Orange','Nostalgia Ultra'] },
  { artist:'Solange',            label:'Columbia',              albums:['A Seat at the Table','When I Get Home','True'] },
  { artist:'Thundercat',         label:'Brainfeeder',           albums:['Drunk','It Is What It Is','The Golden Age of Apocalypse','Apocalypse'] },
  { artist:'Hiatus Kaiyote',     label:'Brainfeeder',           albums:['Choose Your Weapon','Tawk Tomahawk','Love Heart Cheat Code'] },
  { artist:'BADBADNOTGOOD',      label:'Innovative Leisure',    albums:['IV','III','Talk Memory','BBNG'] },
  { artist:'Jungle',             label:'XL Recordings',         albums:['For Ever','Loving in Stereo','Jungle','Volcano','Fantasia'] },
  { artist:'Arca',               label:'Mute',                  albums:['Mutant','Kick i','Kick ii','Kick iii','Xen','Arca'] },
  { artist:'Jamie xx',           label:'Young Turks',           albums:['In Colour'] },
  { artist:'Bonobo',             label:'Ninja Tune',            albums:['Migration','The North Borders','Black Sands','Days to Come'] },
  { artist:'Caribou',            label:'Merge',                 albums:['Swim','Our Love','Suddenly','Up in Flames'] },
  { artist:'Nicolas Jaar',       label:'Clown & Sunset',        albums:['Space Is Only Noise','Sirens','Network'] },
  { artist:'Com Truise',         label:'Ghostly International', albums:['Galactic Melt','Silicon Tare','Iteration','In Decay'] },
  { artist:'Beach House',        label:'4AD',                   albums:['Teen Dream','Bloom','Depression Cherry','Thank Your Lucky Stars','7','Once Twice Melody'] },
  { artist:'Four Tet',           label:'Text',                  albums:['Rounds','Pause','There Is Love in You','Beautiful Rewind','New Energy','Sixteen Oceans'] },
  { artist:'Floating Points',    label:'Pluto',                 albums:['Elaenia','Crush','Promises','LesAlpes'] },
  { artist:'Nils Frahm',         label:'Erased Tapes',          albums:['Spaces','Solo','Felt','All Melody','Music for Animals'] },
  { artist:'Jon Hopkins',        label:'Domino',                albums:['Immunity','Singularity','Music for Psychedelic Therapy','Ritual'] },
  { artist:'Thom Yorke',         label:'XL Recordings',         albums:['The Eraser','Suspiria','Anima'] },
  { artist:'Brian Eno',          label:'Opal',                  albums:['Ambient 1: Music for Airports','Another Green World','Before and After Science','Music for Films','Discreet Music'] },
  { artist:'LCD Soundsystem',    label:'DFA',                   albums:['Sound of Silver','This Is Happening','American Dream','45:33'] },
  { artist:'James Blake',        label:'Polydor',               albums:['James Blake','Overgrown','The Colour in Anything','Assume Form','Friends That Break Your Heart'] },
  { artist:'Flying Lotus',       label:'Warp',                  albums:['Cosmogramma',"You're Dead!",'Until the Quiet Comes','Flamagra','Los Angeles'] },
  { artist:'Kendrick Lamar',     label:'TDE / Aftermath',       albums:['DAMN.','good kid, m.A.A.d city','Section.80','To Pimp a Butterfly','Mr. Morale & the Big Steppers'] },
  { artist:'Madlib',             label:'Stones Throw',          albums:['Pinata','Liberation 2','Medicine Show No. 5','Shades of Blue'] },
  { artist:'Daft Punk',          label:'Virgin',                albums:['Discovery','Random Access Memories','Human After All','Homework'] },
  { artist:'Air',                label:'Virgin',                albums:['Moon Safari','Talkie Walkie','10,000 Hz Legend','Love 2','Pocket Symphony'] },
  { artist:'Phoenix',            label:'Loyauté',               albums:['Wolfgang Amadeus Phoenix','Ti Amo','United','Bankrupt!','Alpha Zulu'] },
  { artist:'Hot Chip',           label:'Domino',                albums:['The Warning','Made in the Dark','One Life Stand','Why Make Sense?','A Bath Full of Ecstasy'] },
  { artist:'MGMT',               label:'Columbia',              albums:['Oracular Spectacular','Congratulations','MGMT','Little Dark Age','Loss of Life'] },
  { artist:'Animal Collective',  label:'Domino',                albums:['Merriweather Post Pavilion','Feels','Sung Tongs','Strawberry Jam','Centipede Hz','Time Skiffs'] },
  { artist:'Sufjan Stevens',     label:'Asthmatic Kitty',       albums:['Illinois','Michigan','Carrie & Lowell','Javelin','The Age of Adz'] },
  { artist:'Sigur Rós',          label:'MCA',                   albums:['Ágætis byrjun','( )','Takk...','Með suð í eyrum við spilum endalaust','Kveikur'] },
  { artist:'Boards of Canada',   label:'Warp',                  albums:['Music Has the Right to Children','Geogaddi','The Campfire Headphase',"Tomorrow's Harvest"] },
  { artist:'Aphex Twin',         label:'Warp',                  albums:['Selected Ambient Works 85–92','Richard D. James Album','Syro','drukqs','...I Care Because You Do'] },
  { artist:'Mount Kimbie',       label:'Warp',                  albums:['Crooks & Lovers','Cold Spring Fault Less Youth','Love What Survives','MK 3.5: Die Cuts'] },
  { artist:'Burial',             label:'Hyperdub',              albums:['Burial','Untrue','Rival Dealer','Antidawn'] },
  { artist:'James Holden',       label:'Border Community',      albums:['The Idiots Are Winning','The Animal Spirits','The Inheritors'] },
  { artist:'Grouper',            label:'Yellow Electric',       albums:['Dragging a Dead Deer Up a Hill','Grid of Points','Ruins','A I A'] },
]

// Fill each artist to exactly 10 albums then flatten to 500
const FILLER_WORDS = [
  'Quiet Hours','Silver Tones','Night Drive','Warm Static','Lost Signals',
  'Deep Field','Soft Machine','Ghost Light','Hidden Rooms','Open Channel',
  'Tape Loop','Drift State','Still Life','Colour Fields','Raw Matter',
  'Empty Rooms','Blue Noise','Passing Forms','Shade Studies','Echo Chamber',
]

const ALBUMS = ROSTER.flatMap(({ artist, label, albums }, ai) => {
  const entries = [...albums]
  while (entries.length < 3)
    entries.push(FILLER_WORDS[(ai * 3 + entries.length) % FILLER_WORDS.length])
  return entries.slice(0, 3).map((album, j) => ({
    id:     ai * 10 + j + 1,
    artist,
    album,
    label,
    colors: makeColors(ai * 10 + j),
  }))
})

const COLS_MAX         = 8
const SETTLE_MS        = 120
const GAP              = 6
const DISMISS_THRESHOLD = 0.82

// ── Color-scheme hook ─────────────────────────────────────────────────────────
function useColorScheme() {
  const [dark, setDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e) => setDark(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return dark
}

// CSS custom-property tokens for each scheme.
// Set on the root div; every child reads them via var(--xxx).
const THEME = {
  dark: {
    '--bg':           '#000',
    '--text':         '#fff',
    '--text-muted':   'rgba(255,255,255,0.45)',
    '--text-subdued': 'rgba(255,255,255,0.55)',
    '--text-faint':   'rgba(255,255,255,0.22)',
    '--border':       'rgba(255,255,255,0.065)',
    '--hud-bg':       'rgba(18,18,20,0.8)',
    '--hud-border':   'rgba(255,255,255,0.1)',
    '--hud-text':     'rgba(255,255,255,0.52)',
    '--pip-on':       'rgba(255,255,255,0.85)',
    '--pip-off':      'rgba(255,255,255,0.17)',
    '--detail-bg':    'rgba(0,0,0,0.97)',
    '--label-text':   'rgba(255,255,255,0.35)',
    '--close-bg':     'rgba(255,255,255,0.1)',
    '--close-border': 'rgba(255,255,255,0.15)',
    '--close-text':   'rgba(255,255,255,0.7)',
  },
  light: {
    '--bg':           '#f2f2f7',
    '--text':         '#1c1c1e',
    '--text-muted':   'rgba(0,0,0,0.5)',
    '--text-subdued': 'rgba(0,0,0,0.6)',
    '--text-faint':   'rgba(0,0,0,0.28)',
    '--border':       'rgba(0,0,0,0.09)',
    '--hud-bg':       'rgba(255,255,255,0.85)',
    '--hud-border':   'rgba(0,0,0,0.1)',
    '--hud-text':     'rgba(0,0,0,0.55)',
    '--pip-on':       'rgba(0,0,0,0.75)',
    '--pip-off':      'rgba(0,0,0,0.14)',
    '--detail-bg':    'rgba(242,242,247,0.98)',
    '--label-text':   'rgba(0,0,0,0.4)',
    '--close-bg':     'rgba(0,0,0,0.07)',
    '--close-border': 'rgba(0,0,0,0.12)',
    '--close-text':   'rgba(0,0,0,0.6)',
  },
}

// Fast spring: re-sort snaps quickly but still has physical feel
const REFLOW_SPRING = { type: 'spring', stiffness: 480, damping: 38, mass: 0.8 }
// Slower spring for the post-gesture settle-to-grid snap
const SETTLE_SPRING = { type: 'spring', stiffness: 300, damping: 28, mass: 1 }

const clamp     = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const touchSpan = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)
const rootEl    = () => document.getElementById('grid-root')

// ── iTunes artwork ─────────────────────────────────────────────────────────────
// Fetches in parallel batches so we don't blast 500 requests at once.
// Results trickle in and React re-renders as each batch completes.
async function fetchSingle({ id, artist, album }) {
  const q = encodeURIComponent(`${artist} ${album}`)
  const { results } = await fetch(
    `https://itunes.apple.com/search?term=${q}&entity=album&limit=5&media=music`
  ).then(r => r.json())
  const hit =
    results.find(r => r.collectionName?.toLowerCase() === album.toLowerCase()) ??
    results.find(r => r.collectionName?.toLowerCase().includes(
      album.toLowerCase().split(' ').slice(0, 2).join(' ')
    )) ??
    results[0]
  if (!hit?.artworkUrl100) throw new Error('no art')
  return {
    id,
    url:          hit.artworkUrl100.replace('100x100bb', '600x600bb').replace(/^http:/, 'https:'),
    collectionId: hit.collectionId ?? null,
  }
}

const BATCH = 30
const BATCH_DELAY = 80

async function fetchAllArtwork(albums, onBatch) {
  for (let i = 0; i < albums.length; i += BATCH) {
    const batch   = albums.slice(i, i + BATCH)
    const settled = await Promise.allSettled(batch.map(fetchSingle))
    const urls    = {}
    const ids     = {}
    settled.forEach(r => {
      if (r.status !== 'fulfilled') return
      urls[r.value.id] = r.value.url
      if (r.value.collectionId) ids[r.value.id] = r.value.collectionId
    })
    onBatch(urls, ids)
    if (i + BATCH < albums.length) await new Promise(r => setTimeout(r, BATCH_DELAY))
  }
}

// ── Artwork colour sampling ────────────────────────────────────────────────────
// Loads the image with crossOrigin="anonymous" so we can read pixels,
// weights mid-tones (sin curve peaks at brightness 127, drops to 0 at
// pure black/white), then returns an hsl() string tuned for dark/light mode.
function sampleBgColor(artUrl, dark) {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const SZ = 48
        const canvas = Object.assign(document.createElement('canvas'), { width: SZ, height: SZ })
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, SZ, SZ)
        const { data } = ctx.getImageData(0, 0, SZ, SZ)
        let rW = 0, gW = 0, bW = 0, totalW = 0
        for (let i = 0; i < data.length; i += 4) {
          const lum = (data[i] + data[i + 1] + data[i + 2]) / 3
          const w   = Math.sin((lum / 255) * Math.PI) // 0 at black/white, 1 at grey
          rW += data[i] * w; gW += data[i + 1] * w; bW += data[i + 2] * w
          totalW += w
        }
        if (totalW === 0) return resolve(null)
        const r = rW / totalW / 255, g = gW / totalW / 255, b = bW / totalW / 255
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
        const l = (max + min) / 2
        const s = d === 0 ? 0 : d / (l > 0.5 ? 2 - max - min : max + min)
        let h = 0
        if (d !== 0) {
          if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
          else if (max === g) h = (b - r) / d + 2
          else h = (r - g) / d + 4
          h /= 6
        }
        const hDeg = Math.round(h * 360)
        const sPct = Math.round(s * 100)
        resolve(dark
          ? `hsl(${hDeg}, ${Math.min(sPct, 55)}%, 8%)`
          : `hsl(${hDeg}, ${Math.min(sPct * 0.35, 18)}%, 93%)`)
      } catch { resolve(null) }
    }
    img.onerror = () => resolve(null)
    img.src = artUrl
  })
}

// ── Track fetching ─────────────────────────────────────────────────────────────
const fmt = ms => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`

async function fetchTracks(collectionId) {
  const { results } = await fetch(
    `https://itunes.apple.com/lookup?id=${collectionId}&entity=song&limit=50`
  ).then(r => r.json())
  return results
    .filter(r => r.wrapperType === 'track')
    .sort((a, b) => (a.discNumber - b.discNumber) || (a.trackNumber - b.trackNumber))
}

// ── TrackRow ───────────────────────────────────────────────────────────────────
const TrackRow = memo(function TrackRow({ track, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.025, type: 'spring', stiffness: 420, damping: 36 }}
      style={{
        display: 'flex', alignItems: 'center', gap: 16,
        padding: '9px 0',
        borderBottom: '0.5px solid var(--border)',
        cursor: 'default',
      }}
    >
      <span style={{ width: 28, textAlign: 'right', fontSize: 13, color: 'var(--text-faint)', flexShrink: 0 }}>
        {track.trackNumber}
      </span>
      <span style={{ flex: 1, fontSize: 15, fontWeight: 400, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {track.trackName}
      </span>
      <span style={{ fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>
        {track.trackTimeMillis ? fmt(track.trackTimeMillis) : '—'}
      </span>
    </motion.div>
  )
})

// ── AlbumDetailView ────────────────────────────────────────────────────────────
function AlbumDetailView({ album, artUrl, collectionId, onClose, dark, dismissMV }) {
  const [tracks, setTracks] = useState(null)

  useEffect(() => {
    if (!collectionId) return
    fetchTracks(collectionId).then(setTracks).catch(() => setTracks([]))
  }, [collectionId])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const w         = window.innerWidth
  const h         = window.innerHeight
  const artSizePx = Math.min(w * 0.38, h * 0.52, 480)
  const padLeft   = Math.min(72, Math.max(24, w * 0.06))
  const padTop    = Math.min(80, Math.max(40, h * 0.08))
  const artGap    = Math.min(56, Math.max(24, w * 0.04))
  // Palette fallback while canvas sampling is in-flight
  const hue              = parseInt(album.colors[1].match(/\d+/)[0], 10)
  const paletteBg        = dark ? `hsl(${hue}, 35%, 7%)` : `hsl(${hue}, 22%, 93%)`
  const [sampledBg, setSampledBg] = useState(null)
  useEffect(() => {
    if (!artUrl) return
    sampleBgColor(artUrl, dark).then(c => { if (c) setSampledBg(c) })
  }, [artUrl, dark])
  const bgColor = sampledBg ?? paletteBg

  // Fades info text as the user pinches — background uses its own exit animation
  const contentOpacity = useTransform(dismissMV, [0.7, 1], [0, 1])

  return (
    <>
      {/* Background — fades independently */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.2 } }}
        exit={{ opacity: 0, transition: { duration: 0.22 } }}
        style={{ position: 'fixed', inset: 0, zIndex: 399, background: bgColor, pointerEvents: 'none', transition: 'background-color 0.5s ease' }}
      />

      {/* Content + art */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.2 } }}
        exit={{ opacity: 0, transition: { duration: 0.18 } }}
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, zIndex: 400 }}
      >
        <div style={{
          display: 'flex', alignItems: 'flex-start',
          padding: `${padTop}px ${padLeft}px 48px`,
          gap: artGap,
          height: '100%', overflowY: 'auto',
        }}>
          {/* Art — layoutId springs it back on unmount */}
          <motion.div
            layoutId={`art-${album.id}`}
            transition={{ type: 'spring', stiffness: 260, damping: 36 }}
            onClick={e => e.stopPropagation()}
            style={{
              width: artSizePx, height: artSizePx,
              flexShrink: 0, borderRadius: 3,
              overflow: 'hidden', position: 'relative', zIndex: 2,
              background: `linear-gradient(148deg, ${album.colors[0]}, ${album.colors[1]} 52%, ${album.colors[2]})`,
              boxShadow: 'none',
            }}
          >
            {artUrl && (
              <img src={artUrl} alt={album.album}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
          </motion.div>

          {/* Info + tracks — fades with gesture via contentOpacity */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            onClick={e => e.stopPropagation()}
            style={{ flex: 1, minWidth: 0, paddingTop: 4, opacity: contentOpacity }}
          >
            <p style={{ margin: '0 0 6px', fontSize: 12, fontWeight: 500, color: 'var(--label-text)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              {album.label}
            </p>
            <h1 style={{ margin: '0 0 6px', fontSize: 'clamp(22px, 3.5vw, 42px)', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              {album.album}
            </h1>
            <h2 style={{ margin: '0 0 32px', fontSize: 'clamp(15px, 2vw, 20px)', fontWeight: 400, color: 'var(--text-subdued)' }}>
              {album.artist}
            </h2>
            {tracks === null && collectionId && (
              <p style={{ color: 'var(--text-faint)', fontSize: 14 }}>Loading…</p>
            )}
            {tracks?.map((t, i) => <TrackRow key={t.trackId ?? i} track={t} index={i} />)}
            {tracks === null && !collectionId && (
              <p style={{ color: 'var(--text-faint)', fontSize: 14 }}>No track data available</p>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* Close button — upper-left, above all layers */}
      <motion.button
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ delay: 0.18 }}
        onClick={onClose}
        style={{
          position: 'fixed', top: 16, left: 18,
          zIndex: 403,
          background: 'var(--close-bg)', border: '0.5px solid var(--close-border)',
          borderRadius: '50%', color: 'var(--close-text)',
          fontSize: 18, lineHeight: 1,
          width: 32, height: 32,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', fontFamily: 'inherit',
        }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="1" y1="1" x2="11" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          <line x1="11" y1="1" x2="1" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </motion.button>
    </>
  )
}

// ── AlbumCard ──────────────────────────────────────────────────────────────────
const AlbumCard = memo(function AlbumCard({ album, size, artUrl, onSelect }) {
  const radius   = 3
  const fz       = clamp(9, size * 0.065, 14)
  const noteSize = clamp(10, size * 0.22, 72)
  const showText = size >= 82

  return (
    <div onClick={onSelect} style={{ cursor: 'pointer', minWidth: 0 }}>
      <motion.div
        layoutId={`art-${album.id}`}
        data-art-id={album.id}
        // Let Framer Motion manage visibility via its leader/follower system.
        // When the detail view mounts with the same layoutId, FM automatically
        // hides this element and animates the detail art from this position.
        style={{
          width: '100%', aspectRatio: '1', borderRadius: radius,
          overflow: 'hidden', position: 'relative',
          background: `linear-gradient(148deg, ${album.colors[0]} 0%, ${album.colors[1]} 52%, ${album.colors[2]} 100%)`,
          boxShadow: 'none',
          // Force correct border-radius clipping in Safari on composited layers
          WebkitMaskImage: '-webkit-radial-gradient(white, black)',
        }}
      >
        <span aria-hidden style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: noteSize, opacity: 0.18, color: '#fff', pointerEvents: 'none',
        }}>♪</span>
        <AnimatePresence>
          {artUrl && (
            <motion.img key={artUrl} src={artUrl} alt={album.album}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
        </AnimatePresence>
      </motion.div>

      {showText && (
        <div style={{ paddingTop: 5 }}>
          <p style={{ margin: 0, fontSize: fz, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {album.album}
          </p>
          <p style={{ margin: 0, fontSize: fz, fontWeight: 400, color: 'var(--text-muted)', lineHeight: 1.35, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {album.artist}
          </p>
        </div>
      )}
    </div>
  )
})

// ── ListRow ────────────────────────────────────────────────────────────────────
// Variants for staggered row text reveal (the art animates separately via layoutId)
const rowVariants = {
  hidden: { opacity: 0, x: -12 },
  show:   { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 380, damping: 32 } },
}

const ListRow = memo(function ListRow({ album, artUrl, index, onSelect }) {
  return (
    <motion.div
      variants={rowVariants}
      onClick={onSelect}
      style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '9px 24px', cursor: 'pointer', borderBottom: '0.5px solid var(--border)' }}
    >

      {/* Same layoutId as AlbumCard — Framer Motion morphs from grid tile to here */}
      <motion.div
        layoutId={`art-${album.id}`}
        data-art-id={album.id}
        style={{
          width: 44, height: 44, flexShrink: 0, borderRadius: 3,
          overflow: 'hidden', position: 'relative',
          background: `linear-gradient(148deg, ${album.colors[0]}, ${album.colors[1]} 52%, ${album.colors[2]})`,
          WebkitMaskImage: '-webkit-radial-gradient(white, black)',
        }}
      >
        {artUrl && <img src={artUrl} alt={album.album} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
      </motion.div>

      <div style={{ minWidth: 0, flex: 1 }}>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--text)', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{album.album}</p>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 400, color: 'var(--text-muted)', lineHeight: 1.35, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{album.artist}</p>
      </div>
      <span style={{ fontSize: 12, color: 'var(--text-faint)', flexShrink: 0 }}>{album.label}</span>
    </motion.div>
  )
})

// ── HUD ────────────────────────────────────────────────────────────────────────
function HUD({ cols, isListView }) {
  return (
    <div style={{
      position: 'fixed', top: 14, left: '50%', transform: 'translateX(-50%)',
      display: 'flex', alignItems: 'center', gap: 8,
      background: 'var(--hud-bg)', backdropFilter: 'blur(24px) saturate(200%)',
      WebkitBackdropFilter: 'blur(24px) saturate(200%)',
      border: '0.5px solid var(--hud-border)',
      borderRadius: 11, padding: '5px 14px 5px 11px',
      fontSize: 12, fontWeight: 500, color: 'var(--hud-text)',
      letterSpacing: '0.01em', pointerEvents: 'none', whiteSpace: 'nowrap',
    }}>
      <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
        {[1,2,3,4].map(n => (
          <motion.div key={n} animate={{
            background: (!isListView && n <= Math.ceil(cols / 2)) ? 'var(--pip-on)' : 'var(--pip-off)',
            width: (!isListView && n <= Math.ceil(cols / 2)) ? 6 : 5,
            height: (!isListView && n <= Math.ceil(cols / 2)) ? 6 : 5,
          }} transition={{ duration: 0.18 }} style={{ borderRadius: '50%' }} />
        ))}
      </div>
      <span>{isListView ? 'List' : `${cols} col${cols !== 1 ? 's' : ''}`}</span>
      <span style={{ color: 'var(--text-faint)' }}>·</span>
      <span>{ALBUMS.length} albums</span>
    </div>
  )
}

// ── Player ─────────────────────────────────────────────────────────────────────
const DEMO_DURATION = 214
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function Player({ album, artUrl, dark, isPlaying, onToggle }) {
  const [progress, setProgress] = useState(0.18)

  useEffect(() => {
    if (!isPlaying) return
    const id = setInterval(() => setProgress(p => p >= 1 ? 0 : p + 1 / DEMO_DURATION / 10), 100)
    return () => clearInterval(id)
  }, [isPlaying])

  const handleScrub = useCallback((e) => {
    const r = e.currentTarget.getBoundingClientRect()
    setProgress(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)))
  }, [])

  const glassBg     = dark ? 'rgba(22,22,26,0.82)' : 'rgba(255,255,255,0.82)'
  const glassBorder = dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.95)'
  const glassShadow = dark
    ? '0 2px 4px rgba(0,0,0,0.3), 0 20px 60px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -0.5px 0 rgba(0,0,0,0.3)'
    : '0 2px 4px rgba(0,0,0,0.05), 0 20px 60px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -0.5px 0 rgba(0,0,0,0.04)'
  const textPrimary = dark ? '#fff' : '#1c1c1e'
  const textSecond  = dark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)'
  const iconColor   = dark ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.7)'
  const trackFill   = dark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.12)'
  const accent      = dark ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.6)'

  const btn = { background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', color: iconColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }

  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0,  opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      style={{
        position: 'fixed', bottom: 8, left: '50%', x: '-50%',
        width: 'calc(100% - 16px)', zIndex: 500,
        background: glassBg,
        backdropFilter: 'blur(56px) saturate(200%)',
        WebkitBackdropFilter: 'blur(56px) saturate(200%)',
        borderRadius: 14,
        border: `0.5px solid ${glassBorder}`,
        boxShadow: glassShadow,
        padding: '8px 16px',
        display: 'flex', alignItems: 'center',
        overflow: 'hidden', userSelect: 'none',
      }}
    >
      {/* Glass top highlight */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '45%', borderRadius: '14px 14px 0 0', pointerEvents: 'none', background: dark ? 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 100%)' : 'linear-gradient(180deg, rgba(255,255,255,0.6) 0%, transparent 100%)' }} />

      {/* LEFT: art + info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: 260, flexShrink: 0 }}>
        <div style={{ width: 42, height: 42, borderRadius: 3, flexShrink: 0, overflow: 'hidden', position: 'relative', background: `linear-gradient(148deg, ${album.colors[0]}, ${album.colors[1]} 52%, ${album.colors[2]})`, WebkitMaskImage: '-webkit-radial-gradient(white, black)' }}>
          {artUrl && <img src={artUrl} alt={album.album} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: textPrimary, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{album.album}</p>
          <p style={{ margin: 0, fontSize: 12, color: textSecond, lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{album.artist}</p>
        </div>
      </div>

      {/* CENTER: controls + scrubber */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '0 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <button style={{ ...btn, opacity: 0.5 }}><Shuffle size={18} strokeWidth={1.75}/></button>

          {/* Skip back — solid */}
          <button style={btn}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <rect x="3" y="4" width="2.5" height="12" rx="1.2"/>
              <path d="M15.5 4L7 10l8.5 6V4z"/>
            </svg>
          </button>

          {/* Play / Pause — solid */}
          <button onClick={onToggle} style={{ ...btn, padding: '4px 10px' }}>
            {isPlaying
              ? <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor">
                  <rect x="4" y="3" width="4.5" height="16" rx="1.5"/>
                  <rect x="13.5" y="3" width="4.5" height="16" rx="1.5"/>
                </svg>
              : <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor">
                  <path d="M6 3l14 8-14 8V3z"/>
                </svg>
            }
          </button>

          {/* Skip forward — solid */}
          <button style={btn}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M4.5 4l8.5 6-8.5 6V4z"/>
              <rect x="14.5" y="4" width="2.5" height="12" rx="1.2"/>
            </svg>
          </button>

          <button style={{ ...btn, opacity: 0.5 }}><Repeat size={18} strokeWidth={1.75}/></button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', maxWidth: 480 }}>
          <span style={{ fontSize: 11, color: textSecond, flexShrink: 0, width: 28, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmtTime(progress * DEMO_DURATION)}</span>
          <div onClick={handleScrub} style={{ flex: 1, height: 3, background: trackFill, borderRadius: 2, cursor: 'pointer', position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${progress * 100}%`, background: accent, borderRadius: 2 }} />
          </div>
          <span style={{ fontSize: 11, color: textSecond, flexShrink: 0, width: 28, fontVariantNumeric: 'tabular-nums' }}>{fmtTime(DEMO_DURATION)}</span>
        </div>
      </div>

      {/* RIGHT: volume + queue */}
      <div style={{ width: 260, flexShrink: 0, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4 }}>
        <button style={{ ...btn, opacity: 0.55 }}><Volume2 size={18} strokeWidth={1.75}/></button>
        <button style={{ ...btn, opacity: 0.55 }}><ListMusic size={18} strokeWidth={1.75}/></button>
      </div>
    </motion.div>
  )
}

// ── App ────────────────────────────────────────────────────────────────────────
export default function App() {
  const dark             = useColorScheme()
  const rootRef          = useRef(null)
  const cellSizeRef      = useRef(null)
  const gestureRef       = useRef(null)
  const touchRef         = useRef(null)
  const settleTimer      = useRef(null)
  const isGesturingRef   = useRef(false)   // true while gesture is live
  const gestureStartSize = useRef(null)    // cellSize at the moment the gesture began

  const [cellSize,      _setCellSize]    = useState(() => Math.round(window.innerWidth / 4.3))
  const [gesturing,     setGesturing]    = useState(false)
  const [artMap,        setArtMap]       = useState({})
  const [collectionMap, setCollectionMap] = useState({})
  const [selectedAlbum, setSelectedAlbum] = useState(null)
  const [nowPlaying,    setNowPlaying]    = useState(ALBUMS[0])
  const [isPlaying,     setIsPlaying]     = useState(true)

  const selectAlbum = useCallback((album) => {
    setSelectedAlbum(album)
    setNowPlaying(album)
    setIsPlaying(true)
  }, [])


  const selectedAlbumRef  = useRef(null)
  useEffect(() => { selectedAlbumRef.current = selectedAlbum }, [selectedAlbum])

  // ── Dismiss-gesture state ───────────────────────────────────────────────────
  // dismissMV drives scale + background-opacity of the detail view directly,
  // bypassing React state so every gesture frame is synchronous.
  const dismissMV           = useMotionValue(1)
  const wheelDismissAccum   = useRef(0)
  const wheelDismissTimer   = useRef(null)

  const closeDetail = useCallback(() => {
    // Fade the info text simultaneously with the container/bg exit animations.
    mAnimate(dismissMV, 0.5, { duration: 0.18, ease: 'easeIn' })
    setSelectedAlbum(null)   // triggers AnimatePresence exit + layoutId spring
  }, [dismissMV])

  // Reset only when OPENING a detail view, not when closing.
  // Resetting on close fires while AnimatePresence still has the component
  // mounted, which jumps contentOpacity back to 1 and causes a flash.
  useEffect(() => {
    if (!selectedAlbum) return
    mAnimate(dismissMV, 1, { duration: 0 })
    wheelDismissAccum.current = 0
  }, [selectedAlbum]) // eslint-disable-line

  useEffect(() => {
    fetchAllArtwork(ALBUMS, (urls, ids) => {
      setArtMap(prev => ({ ...prev, ...urls }))
      setCollectionMap(prev => ({ ...prev, ...ids }))
    })
  }, [])

  const setCellSize = useCallback((next) => {
    _setCellSize((prev) => {
      const w   = rootEl()?.clientWidth ?? window.innerWidth
      const raw = typeof next === 'function' ? next(prev) : next
      const v   = clamp(55, raw, w * 0.997)
      cellSizeRef.current = v
      return v
    })
  }, [])

  useEffect(() => { cellSizeRef.current = cellSize }, []) // eslint-disable-line

  const scheduleSettle = useCallback(() => {
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => {
      const w    = rootEl()?.clientWidth ?? window.innerWidth
      const size = cellSizeRef.current
      const minW = (w - (COLS_MAX - 1) * GAP) / COLS_MAX

      if (size >= minW) {
        let snapCols = clamp(1, COLS_MAX, Math.round((w + GAP) / (size + GAP)))

        // Guard against the "stuck at 1 column" trap.
        // Math.round maps a wide dead zone (roughly ±33% of containerWidth)
        // back to 1 column, so even a firm pinch-out gesture snaps back.
        // If the user demonstrably zoomed OUT (size shrank) and Math.round
        // still gives the same column count as the gesture start, force at
        // least one additional column so the gesture always has an effect.
        const startSize  = gestureStartSize.current
        const startCols  = startSize
          ? clamp(1, COLS_MAX, Math.round((w + GAP) / (startSize + GAP)))
          : snapCols
        if (size < startSize && snapCols <= startCols) {
          snapCols = Math.min(COLS_MAX, startCols + 1)
        }

        setCellSize((w - (snapCols - 1) * GAP) / snapCols)
      }

      isGesturingRef.current   = false
      gestureStartSize.current = null
      setGesturing(false)
    }, SETTLE_MS)
  }, [setCellSize])

  const beginGesture = useCallback(() => {
    // Record where we started only on the first event of a new gesture
    if (!isGesturingRef.current) {
      gestureStartSize.current = cellSizeRef.current
      isGesturingRef.current   = true
    }
    setGesturing(true)
    clearTimeout(settleTimer.current)
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    // ── Shared helper: commit or spring-back the dismiss gesture ─────────────
    const commitDismiss = () => {
      if (dismissMV.get() < DISMISS_THRESHOLD) {
        // Don't reset dismissMV here — it would jump contentOpacity back to 1
        // while AnimatePresence still has the component mounted, causing a flash.
        // The useEffect in App resets it the next time an album is opened.
        setSelectedAlbum(null)
      } else {
        mAnimate(dismissMV, 1, { type: 'spring', stiffness: 360, damping: 30 })
      }
    }

    // ── Trackpad wheel pinch ──────────────────────────────────────────────────
    const onWheel = (e) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      if (selectedAlbumRef.current) {
        if (e.deltaY > 0) {
          // Pinching in: accumulate and map to a continuous dismiss scale
          wheelDismissAccum.current = Math.min(160, wheelDismissAccum.current + e.deltaY)
          const progress = wheelDismissAccum.current / 160
          dismissMV.set(Math.max(0.55, 1 - progress * 0.45))
          clearTimeout(wheelDismissTimer.current)
          wheelDismissTimer.current = setTimeout(() => {
            commitDismiss()
            wheelDismissAccum.current = 0
          }, 220)
        }
        return
      }
      beginGesture()
      setCellSize(p => p - e.deltaY * 1.8)
      scheduleSettle()
    }

    // ── Safari GestureEvent (most accurate on macOS) ──────────────────────────
    const onGestureStart = (e) => {
      e.preventDefault()
      gestureRef.current = cellSizeRef.current
      beginGesture()
    }
    const onGestureChange = (e) => {
      e.preventDefault()
      if (selectedAlbumRef.current) {
        if (e.scale < 1) {
          // Pinching in: e.scale goes below 1 as fingers come together
          dismissMV.set(Math.max(0.55, e.scale))
        }
        return
      }
      if (gestureRef.current !== null) { setCellSize(gestureRef.current * e.scale); scheduleSettle() }
    }
    const onGestureEnd = (e) => {
      e.preventDefault()
      if (selectedAlbumRef.current) { commitDismiss(); return }
      gestureRef.current = null
    }

    // ── Touch pinch ───────────────────────────────────────────────────────────
    const onTouchStart = (e) => {
      if (e.touches.length === 2) { touchRef.current = { dist: touchSpan(e.touches), startSize: cellSizeRef.current }; beginGesture() }
    }
    const onTouchMove = (e) => {
      if (e.touches.length !== 2 || !touchRef.current) return
      e.preventDefault()
      const span = touchSpan(e.touches)
      if (selectedAlbumRef.current) {
        const ratio = span / touchRef.current.dist
        if (ratio < 1) dismissMV.set(Math.max(0.55, ratio))
        return
      }
      setCellSize(touchRef.current.startSize * (span / touchRef.current.dist))
      scheduleSettle()
    }
    const onTouchEnd = () => {
      if (selectedAlbumRef.current) { commitDismiss() }
      touchRef.current = null
    }

    const p = { passive: false }
    el.addEventListener('wheel',         onWheel,         p)
    el.addEventListener('gesturestart',  onGestureStart,  p)
    el.addEventListener('gesturechange', onGestureChange, p)
    el.addEventListener('gestureend',    onGestureEnd,    p)
    el.addEventListener('touchstart',    onTouchStart,    p)
    el.addEventListener('touchmove',     onTouchMove,     p)
    el.addEventListener('touchend',      onTouchEnd)
    return () => {
      el.removeEventListener('wheel',         onWheel)
      el.removeEventListener('gesturestart',  onGestureStart)
      el.removeEventListener('gesturechange', onGestureChange)
      el.removeEventListener('gestureend',    onGestureEnd)
      el.removeEventListener('touchstart',    onTouchStart)
      el.removeEventListener('touchmove',     onTouchMove)
      el.removeEventListener('touchend',      onTouchEnd)
    }
  }, [setCellSize, beginGesture, scheduleSettle])

  const w          = rootRef.current?.clientWidth ?? window.innerWidth
  const minColW    = (w - (COLS_MAX - 1) * GAP) / COLS_MAX
  const isListView = cellSize < minColW
  const approxCols = isListView ? 0 : clamp(1, COLS_MAX, Math.round((w + GAP) / (cellSize + GAP)))
  // Grid has GAP px padding on each side, so usable track width is w − 2×GAP.
  // cardSize must match exactly what CSS grid allocates per 1fr track.
  const gridW    = w - 2 * GAP
  const cardSize = approxCols > 0 ? (gridW - (approxCols - 1) * GAP) / approxCols : 80

  /*
    Transition strategy
    ───────────────────
    While the user is pinching (gesturing=true):
      • card WIDTH changes instantly (it's a plain style prop, not animated) → squares
        visibly scale with your fingers, 1:1, zero delay.
      • layout POSITION: we still run Framer Motion layout so it can track where each
        card IS, but with a very fast spring so threshold crossings (items jumping rows)
        feel snappy rather than jarring.

    When gesture ends (gesturing=false):
      • cellSize snaps to the nearest clean column multiple
      • layout position animates with the slower settle spring — this is the moment you
        see cards glide into their final grid positions ("re-sort").
  */
  const posTransition = gesturing ? REFLOW_SPRING : SETTLE_SPRING

  return (
    <div id="grid-root" ref={rootRef} style={{
      // Spread CSS custom properties so every descendant can use var(--xxx)
      ...THEME[dark ? 'dark' : 'light'],
      height: '100vh', overflow: 'hidden', background: 'var(--bg)',
      position: 'relative',
      touchAction: 'pan-y',
      userSelect: 'none', WebkitUserSelect: 'none',
    }}>

      {/*
        LayoutGroup lets layoutId="art-{id}" animate across the grid→list
        boundary. AnimatePresence mode="sync" runs exit + enter together so
        the art tiles fly while the rest of the UI crossfades.
      */}
      <LayoutGroup>
        <AnimatePresence mode="sync">

          {/* ── Grid ──────────────────────────────────────────────────────── */}
          {!isListView && (
            <motion.div
              key="grid"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.18 } }}
              style={{ position: 'absolute', inset: 0, overflowY: 'auto' }}
            >
              <div style={{
                display: 'grid',
                // minmax(0,1fr) prevents any track from absorbing stray
                // subpixel overflow, which would make the last column narrower.
                gridTemplateColumns: `repeat(${approxCols || COLS_MAX}, minmax(0, 1fr))`,
                gap: GAP,
                padding: `52px ${GAP}px 48px`,
              }}>
                {ALBUMS.map(a => (
                  <motion.div key={a.id} layout="position" transition={posTransition}>
                    <AlbumCard
                      album={a} size={cardSize} artUrl={artMap[a.id]}
                      onSelect={() => selectAlbum(a)}
                    />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── List ──────────────────────────────────────────────────────── */}
          {isListView && (
            <motion.div
              key="list"
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              variants={{
                hidden: {},
                // stagger kicks off after a tiny delay so art tiles have started moving
                show: { transition: { staggerChildren: 0.032, delayChildren: 0.06 } },
              }}
              style={{ position: 'absolute', inset: 0, overflowY: 'auto', paddingTop: 52 }}
            >
              {ALBUMS.map((a, i) => (
                <ListRow key={a.id} album={a} artUrl={artMap[a.id]} index={i}
                  onSelect={() => selectAlbum(a)} />
              ))}
            </motion.div>
          )}

        </AnimatePresence>

        {/* ── Detail view — inside the same LayoutGroup so layoutId finds the
             grid/list source element and can animate between them ────────────── */}
        <AnimatePresence>
          {selectedAlbum && (
            <AlbumDetailView
              key={selectedAlbum.id}
              album={selectedAlbum}
              artUrl={artMap[selectedAlbum.id]}
              collectionId={collectionMap[selectedAlbum.id]}
              onClose={closeDetail}
            dark={dark}
            dismissMV={dismissMV}
          />
          )}
        </AnimatePresence>
      </LayoutGroup>

      {/* ── Floating player ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {nowPlaying && (
          <Player
            key="player"
            album={nowPlaying}
            artUrl={artMap[nowPlaying.id]}
            dark={dark}
            isPlaying={isPlaying}
            onToggle={() => setIsPlaying(p => !p)}
          />
        )}
      </AnimatePresence>

      {/* ── Tidal logo ────────────────────────────────────────────────────────── */}
      <div style={{
        position: 'fixed', top: 14, left: 18,
        color: 'var(--text)', opacity: 0.85,
        pointerEvents: 'none', zIndex: 50,
      }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19.58 4.29031C19.9606 3.90323 20.5776 3.90323 20.9582 4.29031L23.7146 7.09384C24.0951 7.48092 24.0951 8.10851 23.7146 8.4956L20.9582 11.2991C20.5776 11.6862 19.9606 11.6862 19.58 11.2991L16.8236 8.4956C16.4431 8.10851 16.4431 7.48092 16.8236 7.09384L19.58 4.29031Z" fill="currentColor"/>
          <path d="M11.3109 4.29031C11.6915 3.90323 12.3085 3.90323 12.6891 4.29031L15.4455 7.09384C15.826 7.48092 15.826 8.10851 15.4455 8.4956L12.6891 11.2991C12.3085 11.6862 11.6915 11.6862 11.3109 11.2991L8.55454 8.4956C8.17396 8.10851 8.17396 7.48092 8.55454 7.09384L11.3109 4.29031Z" fill="currentColor"/>
          <path d="M3.0418 4.29032C3.42238 3.90323 4.03941 3.90323 4.41999 4.29032L7.17635 7.09384C7.55693 7.48092 7.55693 8.10851 7.17635 8.4956L4.41999 11.2991C4.03941 11.6862 3.42238 11.6862 3.0418 11.2991L0.285431 8.4956C-0.0951438 8.10851 -0.0951438 7.48092 0.285431 7.09384L3.0418 4.29032Z" fill="currentColor"/>
          <path d="M11.3109 12.7009C11.6915 12.3138 12.3085 12.3138 12.6891 12.7009L15.4455 15.5044C15.826 15.8915 15.826 16.5191 15.4455 16.9062L12.6891 19.7097C12.3085 20.0968 11.6915 20.0968 11.3109 19.7097L8.55454 16.9062C8.17396 16.5191 8.17396 15.8915 8.55454 15.5044L11.3109 12.7009Z" fill="currentColor"/>
        </svg>
      </div>


      <motion.div
        animate={{ opacity: isListView ? 0 : 1 }}
        transition={{ duration: 0.2 }}
        style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', fontSize: 11, color: 'var(--text-faint)', pointerEvents: 'none', letterSpacing: '0.03em' }}
      >
        Pinch or ⌘-scroll to zoom
      </motion.div>
    </div>
  )
}

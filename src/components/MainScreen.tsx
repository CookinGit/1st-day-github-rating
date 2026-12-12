import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import CategoryCard from './CategoryCard'
import DetailPanel from './DetailPanel'
import ScoreCircle from './ScoreCircle'
import SearchBar from './SearchBar'
import { fetchRating, normalizeUsername } from '../lib/github'
import { CATEGORY_META, CATEGORY_ORDER, type CategoryKey, type GitHubUser, type Rating } from '../lib/types'

const RECENT_KEY = 'gh-rater:recent'

function loadRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    const list = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(list) ? list.filter((v): v is string => typeof v === 'string').slice(0, 6) : []
  } catch {
    return []
  }
}

const EXAMPLES = ['torvalds', 'sindresorhus', 'antfu', 'theprimeagen']

function Hero() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className="mx-auto mt-10 grid max-w-4xl items-center gap-8 sm:mt-14 sm:grid-cols-[auto_1fr]"
    >
      <div className="relative mx-auto h-52 w-52 sm:h-60 sm:w-60">
        <motion.div
          className="absolute inset-2 rounded-full bg-gradient-to-br from-[#ffe1cf] via-[#ffe0ee] to-[#dce9ff] blur-2xl"
          animate={{ scale: [1, 1.06, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="clay absolute inset-0 grid place-items-center rounded-full">
          <motion.span
            className="font-display text-7xl font-extrabold text-muted/40"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            ?
          </motion.span>
        </div>
        {CATEGORY_ORDER.map((key, i) => {
          const meta = CATEGORY_META[key]
          const angle = (-90 + i * 60) * (Math.PI / 180)
          return (
            <motion.span
              key={key}
              className="absolute hidden h-10 w-10 place-items-center rounded-2xl text-base shadow-[5px_5px_12px_rgba(159,174,197,0.5),-4px_-4px_11px_rgba(255,255,255,0.95)] sm:grid"
              style={{
                left: `${50 + Math.cos(angle) * 61}%`,
                top: `${50 + Math.sin(angle) * 61}%`,
                translate: '-50% -50%',
                background: `linear-gradient(145deg, #ffffff, ${meta.soft})`,
              }}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3 + i * 0.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.15 }}
            >
              {meta.emoji}
            </motion.span>
          )
        })}
      </div>

      <div className="text-center sm:text-left">
        <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
          Six statuses. <span className="bg-gradient-to-r from-[#ef4f7c] to-[#8b5cf6] bg-clip-text text-transparent">One score.</span>
        </h2>
        <p className="mt-3 max-w-md text-sm font-semibold leading-relaxed text-muted sm:text-base">
          Type a public GitHub username. The app reads public data and rates the account out of 10 on six
          statuses. Tap a status to see what built the number.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
          {EXAMPLES.map((name) => (
            <span key={name} className="clay-sm px-3 py-1.5 text-xs font-bold text-muted">
              @{name}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

function LoadingCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="mx-auto mt-10 max-w-3xl"
    >
      <div className="clay flex flex-col items-center gap-5 p-8 sm:flex-row sm:p-10">
        <div className="relative grid h-36 w-36 shrink-0 place-items-center">
          <motion.span
            className="absolute inset-0 rounded-full border-[10px] border-[#e2e8f4] border-t-[#ef4f7c] border-r-[#8b5cf6]"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
          />
          <span className="font-display text-2xl font-extrabold text-muted">…</span>
        </div>
        <div className="w-full space-y-3">
          <div className="mx-auto h-4 w-40 rounded-full bg-[#e4e9f4] sm:mx-0" />
          <div className="mx-auto h-3 w-56 rounded-full bg-[#e8ecf6] sm:mx-0" />
          <div className="grid grid-cols-2 gap-2 pt-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <motion.div
                key={i}
                className="h-8 rounded-xl bg-[#e6ebf6]"
                animate={{ opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.12 }}
              />
            ))}
          </div>
          <p className="pt-1 text-center text-xs font-bold text-muted sm:text-left">Reading public GitHub data…</p>
        </div>
      </div>
    </motion.div>
  )
}

export default function MainScreen() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [rating, setRating] = useState<Rating | null>(null)
  const [user, setUser] = useState<GitHubUser | null>(null)
  const [selected, setSelected] = useState<CategoryKey | null>(null)
  const [playKey, setPlayKey] = useState(0)
  const [recent, setRecent] = useState<string[]>(loadRecent)

  const run = useCallback(async (raw: string) => {
    const name = normalizeUsername(raw)
    if (!name) return
    setLoading(true)
    setError('')
    setSelected(null)
    setRating(null)
    setUser(null)
    try {
      const result = await fetchRating(name)
      setUser(result.user)
      setRating(result.rating)
      setQuery(result.user.login)
      setPlayKey((k) => k + 1)
      setRecent((prev) => {
        const next = [result.user.login, ...prev.filter((p) => p.toLowerCase() !== result.user.login.toLowerCase())].slice(0, 6)
        try {
          localStorage.setItem(RECENT_KEY, JSON.stringify(next))
        } catch {
          /* storage may be blocked */
        }
        return next
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (rating) window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [rating])

  const activeCat = rating && selected ? rating.categories.find((c) => c.key === selected) ?? null : null

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#ffe6d4] to-[#ffd0e2] text-lg shadow-[4px_4px_10px_rgba(159,174,197,0.45),-4px_-4px_10px_rgba(255,255,255,0.95)]">
            🐱
          </span>
          <span className="font-display text-xl font-extrabold">
            GitHub <span className="bg-gradient-to-r from-[#f2845c] to-[#ef4f7c] bg-clip-text text-transparent">Rater</span>
          </span>
        </div>
        <p className="rounded-full bg-white/60 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
          Public data · no sign in
        </p>
      </motion.header>

      <SearchBar value={query} onChange={setQuery} onSubmit={run} loading={loading} />

      {recent.length > 0 && !rating && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mx-auto mt-4 flex max-w-2xl flex-wrap items-center justify-center gap-2"
        >
          <span className="text-xs font-extrabold uppercase tracking-wide text-muted/70">Recent</span>
          {recent.map((name) => (
            <button
              key={name}
              onClick={() => run(name)}
              className="clay-sm px-3 py-1.5 text-xs font-bold text-ink transition hover:text-[#ef4f7c]"
            >
              @{name}
            </button>
          ))}
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mx-auto mt-8 max-w-xl rounded-[1.75rem] bg-white/70 p-5 text-center shadow-[inset_2px_2px_6px_rgba(255,255,255,0.9),8px_8px_20px_rgba(159,174,197,0.35)]"
            style={{ border: '1px solid rgba(239,79,124,0.25)' }}
          >
            <p className="font-display text-lg font-bold text-[#ef4f7c]">Could not get the rating</p>
            <p className="mt-1 text-sm font-semibold text-muted">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {!rating && !loading && <Hero />}
      {loading && <LoadingCard />}

      {rating && user && (
        <div className="mt-8 grid items-start gap-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-6">
          <div className="lg:sticky lg:top-6">
            <ScoreCircle
              rating={rating}
              user={user}
              selected={selected}
              onSelect={(key) => setSelected((cur) => (cur === key ? null : key))}
              playKey={playKey}
            />
          </div>

          <div>
            <div className="mb-3 flex items-baseline justify-between gap-3 px-1">
              <h2 className="font-display text-lg font-bold">Status breakdown</h2>
              <span className="text-xs font-bold text-muted">tap a status</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {rating.categories.map((cat, i) => (
                <CategoryCard
                  key={cat.key}
                  cat={cat}
                  index={i}
                  active={selected === cat.key}
                  onSelect={() => setSelected((cur) => (cur === cat.key ? null : cat.key))}
                />
              ))}
            </div>
            <DetailPanel cat={activeCat} onClose={() => setSelected(null)} />
            <p className="mt-4 px-1 text-[11px] font-semibold leading-relaxed text-muted/80">
              Data comes from the public GitHub API: profile, the 100 latest repos, 100 recent public events, starred
              repos and organizations. GitHub does not publish clone counts, so forks and saves stand in for clones.
              Scores use a logarithmic scale.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

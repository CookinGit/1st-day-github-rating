import { animate, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { CATEGORY_META, CATEGORY_ORDER, fmt, type CategoryKey, type GitHubUser, type Rating } from '../lib/types'
import { overallVerdict } from '../lib/score'

type Props = {
  rating: Rating
  user: GitHubUser
  selected: CategoryKey | null
  onSelect: (key: CategoryKey) => void
  playKey: number
}

const R = 84
const C = 2 * Math.PI * R

export default function ScoreCircle({ rating, user, selected, onSelect, playKey }: Props) {
  const [shown, setShown] = useState(0)

  useEffect(() => {
    const controls = animate(0, rating.overall, {
      duration: 1.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setShown(v),
    })
    return () => controls.stop()
  }, [rating.overall, playKey])

  const stats = [
    { label: 'Repos', value: fmt(rating.stats.repos) },
    { label: 'Stars', value: fmt(rating.stats.stars) },
    { label: rating.stats.commitsLabel, value: fmt(rating.stats.commits) },
    { label: 'Followers', value: fmt(rating.stats.followers) },
  ]

  return (
    <motion.section
      key={playKey}
      initial={{ opacity: 0, y: 26, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="clay relative p-6 sm:p-7"
    >
      <div className="flex items-center gap-3">
        <motion.img
          src={user.avatar_url}
          alt={user.login}
          initial={{ scale: 0.6, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 200, damping: 15 }}
          className="h-14 w-14 rounded-2xl object-cover shadow-[4px_4px_10px_rgba(159,174,197,0.5),-3px_-3px_9px_rgba(255,255,255,0.95)]"
        />
        <div className="min-w-0">
          <p className="truncate font-display text-xl font-bold leading-tight">{user.name || user.login}</p>
          <a
            href={user.html_url}
            target="_blank"
            rel="noreferrer"
            className="truncate text-sm font-bold text-muted hover:text-ink"
          >
            @{user.login}
          </a>
        </div>
      </div>

      <div className="relative mx-auto mt-6 aspect-square w-full max-w-[330px]">
        {/* soft halo */}
        <motion.div
          className="absolute inset-6 rounded-full bg-gradient-to-br from-[#ffe6d4] via-[#ffe4ee] to-[#e2ecff] blur-2xl"
          animate={{ opacity: [0.65, 0.95, 0.65], scale: [1, 1.04, 1] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />

        <svg viewBox="0 0 220 220" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="overallRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffb37b" />
              <stop offset="35%" stopColor="#ef4f7c" />
              <stop offset="70%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#3f84f6" />
            </linearGradient>
            <filter id="ringGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#b98bd8" floodOpacity="0.45" />
            </filter>
          </defs>
          <circle cx="110" cy="110" r={R} fill="none" stroke="#dfe6f3" strokeWidth="17" />
          <circle cx="110" cy="110" r={R} fill="none" stroke="#ffffff" strokeWidth="17" strokeOpacity="0.35" />
          <motion.circle
            cx="110"
            cy="110"
            r={R}
            fill="none"
            stroke="url(#overallRing)"
            strokeWidth="17"
            strokeLinecap="round"
            filter="url(#ringGlow)"
            strokeDasharray={C}
            transform="rotate(-90 110 110)"
            initial={{ strokeDashoffset: C }}
            animate={{ strokeDashoffset: C * (1 - rating.overall / 10) }}
            transition={{ duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-muted/80">overall</span>
          <div className="flex items-start font-display">
            <motion.span
              className="text-6xl font-extrabold leading-none sm:text-7xl"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 180, damping: 15 }}
            >
              {shown.toFixed(1)}
            </motion.span>
            <span className="mt-2 text-lg font-bold text-muted">/10</span>
          </div>
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="mt-1 rounded-full bg-white/70 px-3 py-1 text-xs font-extrabold text-ink shadow-[2px_2px_6px_rgba(159,174,197,0.3)]"
          >
            {overallVerdict(rating.overall)}
          </motion.span>
        </div>

        {/* orbiting status buttons */}
        {rating.categories.map((cat, i) => {
          const meta = CATEGORY_META[cat.key]
          const angle = (-90 + CATEGORY_ORDER.indexOf(cat.key) * 60) * (Math.PI / 180)
          const isActive = selected === cat.key
          return (
            <motion.button
              key={cat.key}
              onClick={() => onSelect(cat.key)}
              title={`${meta.name} · ${cat.score.toFixed(1)}/10`}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1 + i * 0.07, type: 'spring', stiffness: 260, damping: 18 }}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.95 }}
              className="absolute grid h-11 w-11 place-items-center rounded-2xl text-base sm:h-12 sm:w-12"
              style={{
                left: `${50 + Math.cos(angle) * 44}%`,
                top: `${50 + Math.sin(angle) * 44}%`,
                translate: '-50% -50%',
                background: `linear-gradient(145deg, #ffffff, ${meta.soft})`,
                boxShadow: isActive
                  ? `0 0 0 3px ${meta.accent}, 6px 6px 14px rgba(159,174,197,0.5)`
                  : '6px 6px 14px rgba(159,174,197,0.5), -5px -5px 12px rgba(255,255,255,0.95)',
              }}
            >
              <span>{meta.emoji}</span>
            </motion.button>
          )
        })}
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 + i * 0.06 }}
            className="clay-in px-1 py-2 text-center"
          >
            <p className="font-display text-sm font-bold leading-tight">{s.value}</p>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted/80">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </motion.section>
  )
}

import { motion } from 'framer-motion'
import { CATEGORY_META, type CategoryResult } from '../lib/types'

type Props = {
  cat: CategoryResult
  active: boolean
  index: number
  onSelect: () => void
}

export default function CategoryCard({ cat, active, index, onSelect }: Props) {
  const meta = CATEGORY_META[cat.key]
  const pct = Math.max(3, Math.min(100, Math.round((cat.score / 10) * 100)))

  return (
    <motion.button
      layout
      onClick={onSelect}
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      className="clay clay-press relative overflow-hidden p-4 text-left sm:p-5"
      style={{
        boxShadow: active
          ? `0 0 0 3px ${meta.accent}66, 14px 14px 32px rgba(159,174,197,0.5), -12px -12px 28px rgba(255,255,255,0.95)`
          : undefined,
      }}
      aria-pressed={active}
    >
      <span
        className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full blur-2xl"
        style={{ background: meta.soft }}
      />
      <div className="relative flex items-start justify-between gap-2">
        <span
          className="grid h-10 w-10 place-items-center rounded-2xl text-lg shadow-[3px_3px_8px_rgba(159,174,197,0.45),-3px_-3px_8px_rgba(255,255,255,0.95)]"
          style={{ background: `linear-gradient(145deg, #ffffff, ${meta.soft})` }}
        >
          {meta.emoji}
        </span>
        <span className="font-display text-2xl font-extrabold leading-none" style={{ color: meta.accent }}>
          {cat.score.toFixed(1)}
          <span className="ml-0.5 text-xs font-bold text-muted/70">/10</span>
        </span>
      </div>

      <h3 className="relative mt-3 font-display text-lg font-bold leading-tight">{meta.name}</h3>
      <p className="relative mt-0.5 line-clamp-1 text-xs font-semibold text-muted">{cat.verdict}</p>

      <div
        className="relative mt-3 h-2.5 w-full overflow-hidden rounded-full"
        style={{ background: '#e6ebf6', boxShadow: 'inset 2px 2px 5px rgba(159,174,197,0.55), inset -2px -2px 5px rgba(255,255,255,0.95)' }}
      >
        <motion.span
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ background: `linear-gradient(90deg, ${meta.from}, ${meta.to})` }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ delay: 0.45 + index * 0.06, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.button>
  )
}

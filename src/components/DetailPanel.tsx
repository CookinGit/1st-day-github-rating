import { AnimatePresence, motion } from 'framer-motion'
import SliderBar from './SliderBar'
import { CATEGORY_META, type CategoryResult } from '../lib/types'

export default function DetailPanel({ cat, onClose }: { cat: CategoryResult | null; onClose: () => void }) {
  return (
    <AnimatePresence mode="wait">
      {cat && (
        <motion.section
          key={cat.key}
          initial={{ opacity: 0, height: 0, y: 12 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0, y: -8 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div className="clay mt-4 p-5 sm:p-6">
            {(() => {
              const meta = CATEGORY_META[cat.key]
              return (
                <>
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className="grid h-11 w-11 place-items-center rounded-2xl text-xl shadow-[3px_3px_8px_rgba(159,174,197,0.45),-3px_-3px_8px_rgba(255,255,255,0.95)]"
                      style={{ background: `linear-gradient(145deg, #ffffff, ${meta.soft})` }}
                    >
                      {meta.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xl font-bold leading-tight">{meta.name}</h3>
                      <p className="text-xs font-semibold text-muted">{meta.tagline}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-2xl font-extrabold leading-none" style={{ color: meta.accent }}>
                        {cat.score.toFixed(1)}
                        <span className="text-xs text-muted/70">/10</span>
                      </p>
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-muted/80">{cat.verdict}</p>
                    </div>
                    <button
                      onClick={onClose}
                      aria-label="Close details"
                      className="clay-sm grid h-9 w-9 place-items-center text-muted transition hover:text-ink"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                        <path d="M6 6l12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </div>

                  <div className="mt-5 space-y-4">
                    {cat.metrics.map((m, i) => (
                      <motion.div
                        key={m.label}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + i * 0.08, duration: 0.4 }}
                      >
                        <div className="mb-1.5 flex items-baseline justify-between gap-3">
                          <span className="text-sm font-bold text-ink">{m.label}</span>
                          <span className="text-xs font-extrabold text-muted">{m.display}</span>
                        </div>
                        <SliderBar value={m.value} delay={0.15 + i * 0.09} gradient={[meta.from, meta.to]} />
                      </motion.div>
                    ))}
                  </div>

                  <p className="mt-4 text-[11px] font-semibold leading-relaxed text-muted/80">
                    Bars are scaled from public GitHub data and capped, so big accounts do not max every line.
                  </p>
                </>
              )
            })()}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

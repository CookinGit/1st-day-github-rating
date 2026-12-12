import { motion } from 'framer-motion'
import { useEffect } from 'react'

/** A rounded clay cat that walks in from the right, holding a phone with a score. */
function ClayCat() {
  return (
    <svg viewBox="0 0 340 330" className="h-[240px] w-[260px] drop-shadow-[0_26px_30px_rgba(120,135,175,0.35)] sm:h-[300px] sm:w-[320px]">
      <defs>
        <linearGradient id="furGrad" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#fffaf3" />
          <stop offset="100%" stopColor="#ffd9bd" />
        </linearGradient>
        <linearGradient id="earGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffcbb2" />
          <stop offset="100%" stopColor="#ff9f88" />
        </linearGradient>
        <linearGradient id="phoneBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4b3a6b" />
          <stop offset="100%" stopColor="#2a1f45" />
        </linearGradient>
        <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b2f63" />
          <stop offset="100%" stopColor="#231a3d" />
        </linearGradient>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffc38a" />
          <stop offset="50%" stopColor="#ff8fab" />
          <stop offset="100%" stopColor="#8fc7ff" />
        </linearGradient>
        <radialGradient id="cheek" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#ffb3a7" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffb3a7" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* tail */}
      <motion.path
        d="M104 236c-34 4-52-16-48-44 3-22 20-32 30-24"
        fill="none"
        stroke="#ffcbb2"
        strokeWidth="19"
        strokeLinecap="round"
        style={{ transformBox: 'fill-box', transformOrigin: '100% 90%' }}
        animate={{ rotate: [-10, 12, -10] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* legs */}
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center 6%' }}
        animate={{ rotate: [-16, 18, -16] }}
        transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="118" y="248" width="30" height="52" rx="15" fill="#f7b795" />
        <ellipse cx="133" cy="298" rx="22" ry="11" fill="#f2a37f" />
      </motion.g>
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center 6%' }}
        animate={{ rotate: [18, -16, 18] }}
        transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="162" y="248" width="30" height="52" rx="15" fill="#ffd3bb" />
        <ellipse cx="177" cy="298" rx="22" ry="11" fill="#f9bd9e" />
      </motion.g>

      {/* body */}
      <ellipse cx="150" cy="214" rx="66" ry="58" fill="url(#furGrad)" />
      <ellipse cx="150" cy="196" rx="42" ry="34" fill="#fff8f0" opacity="0.75" />

      {/* arm holding phone */}
      <path d="M196 200c14-6 26-16 30-30" fill="none" stroke="#ffd3bb" strokeWidth="20" strokeLinecap="round" />

      {/* phone */}
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: '20% 90%' }}
        initial={{ rotate: 16, y: 14 }}
        animate={{ rotate: -6, y: 0 }}
        transition={{ delay: 1.4, type: 'spring', stiffness: 120, damping: 12 }}
      >
        <rect x="196" y="98" width="104" height="176" rx="24" fill="url(#phoneBody)" />
        <rect x="205" y="109" width="86" height="152" rx="17" fill="url(#screenGrad)" />
        <rect x="238" y="103" width="20" height="4" rx="2" fill="#7b6a9a" />

        {/* score ring on the phone */}
        <circle cx="248" cy="140" r="24" fill="none" stroke="#4a3c6b" strokeWidth="7" />
        <motion.circle
          cx="248"
          cy="140"
          r="24"
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={150.8}
          transform="rotate(-90 248 140)"
          initial={{ strokeDashoffset: 150.8 }}
          animate={{ strokeDashoffset: 150.8 * 0.08 }}
          transition={{ delay: 1.7, duration: 1.1, ease: 'easeOut' }}
        />
        <text x="248" y="146" textAnchor="middle" fontSize="17" fontWeight="800" fill="#ffe6d6" fontFamily="Baloo 2, Nunito, sans-serif">
          10
        </text>
        <text x="248" y="182" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#b6a8d6" fontFamily="Nunito, sans-serif" letterSpacing="1.2">
          GITHUB
        </text>
        <text x="248" y="194" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#b6a8d6" fontFamily="Nunito, sans-serif" letterSpacing="1.2">
          RATER
        </text>
        <rect x="222" y="210" width="52" height="10" rx="5" fill="#5a4a7d" opacity="0.7" />
        <rect x="222" y="226" width="34" height="10" rx="5" fill="#5a4a7d" opacity="0.45" />
      </motion.g>

      {/* head */}
      <ellipse cx="150" cy="132" rx="64" ry="58" fill="url(#furGrad)" />

      {/* ears */}
      <path d="M100 102 92 54 132 80Z" fill="url(#furGrad)" />
      <path d="M200 102 208 54 168 80Z" fill="url(#furGrad)" />
      <path d="M104 96 100 68 124 85Z" fill="url(#earGrad)" />
      <path d="M196 96 200 68 176 85Z" fill="url(#earGrad)" />

      {/* face */}
      <circle cx="126" cy="130" r="8.5" fill="#3b3050" />
      <circle cx="174" cy="130" r="8.5" fill="#3b3050" />
      <circle cx="129" cy="127" r="3" fill="#fff" />
      <circle cx="177" cy="127" r="3" fill="#fff" />
      <ellipse cx="112" cy="150" rx="14" ry="9" fill="url(#cheek)" />
      <ellipse cx="188" cy="150" rx="14" ry="9" fill="url(#cheek)" />
      <path d="M144 146h12l-6 7Z" fill="#f58aa0" />
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}
        animate={{ scaleY: [1, 1.18, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M150 153c0 8-8 12-14 7M150 153c0 8 8 12 14 7"
          fill="none"
          stroke="#c9808f"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </motion.g>
      <path d="M104 142 78 136M104 152 80 154M196 142l26-6M196 152l24 4" stroke="#d9b6a8" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export default function Intro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 3600)
    return () => window.clearTimeout(t)
  }, [onDone])

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-hidden"
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(12px)' }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(1100px_700px_at_20%_0%,#fff4e6_0%,transparent_60%),radial-gradient(900px_600px_at_90%_10%,#e7f0ff_0%,transparent_55%),linear-gradient(160deg,#f2f4fb,#e6ebf7)]" />

      {/* drifting clouds */}
      <motion.div
        className="absolute left-[8%] top-[16%] h-16 w-40 rounded-full bg-white/80 blur-[1px]"
        animate={{ x: [0, 26, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute right-[12%] top-[26%] h-12 w-28 rounded-full bg-white/70 blur-[1px]"
        animate={{ x: [0, -22, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.55, duration: 0.6 }}
          className="mb-1 text-center"
        >
          <h1 className="font-display text-4xl font-extrabold text-ink sm:text-6xl">
            GitHub <span className="bg-gradient-to-r from-[#f2845c] via-[#ef4f7c] to-[#8b5cf6] bg-clip-text text-transparent">Rater</span>
          </h1>
          <p className="mt-2 text-sm font-semibold text-muted sm:text-base">A cat brings the score. You bring the username.</p>
        </motion.div>

        <motion.div
          initial={{ x: '100vw' }}
          animate={{ x: 0 }}
          transition={{ duration: 1.55, ease: [0.33, 1, 0.68, 1] }}
        >
          <motion.div
            animate={{ y: [0, -6, 0], rotate: [0, -1.2, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ClayCat />
          </motion.div>
        </motion.div>
      </div>

      {/* clay street */}
      <div className="absolute inset-x-0 bottom-0 h-[15vh] min-h-[90px] bg-gradient-to-b from-[#dfe5f2] to-[#cdd6e8] shadow-[inset_0_14px_26px_rgba(255,255,255,0.65),0_-18px_34px_rgba(159,174,197,0.3)]" />
      <motion.div
        className="absolute bottom-[7vh] left-0 flex w-[200%] gap-10"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
      >
        {Array.from({ length: 24 }).map((_, i) => (
          <span key={i} className="h-2 w-14 shrink-0 rounded-full bg-white/70" />
        ))}
      </motion.div>

      <motion.button
        onClick={onDone}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        className="clay-sm absolute bottom-5 right-5 z-20 px-4 py-2 text-sm font-bold text-muted"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        Skip intro
      </motion.button>
    </motion.div>
  )
}

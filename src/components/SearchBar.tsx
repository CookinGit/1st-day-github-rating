import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { fetchSuggestions, localSuggestions } from '../lib/github'
import type { Suggest } from '../lib/types'

type Props = {
  value: string
  onChange: (v: string) => void
  onSubmit: (name: string) => void
  loading: boolean
}

function CatMark() {
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#fff3e8] to-[#ffd9c4] shadow-[3px_3px_8px_rgba(159,174,197,0.45),-3px_-3px_8px_rgba(255,255,255,0.95)]">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
        <path d="M6 9 4.5 3.5 9 6M18 9l1.5-5.5L15 6" fill="#ffc7ad" stroke="#e8845f" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M12 5c4.2 0 7 3 7 7.3 0 4.2-3 7.7-7 7.7s-7-3.5-7-7.7C5 8 7.8 5 12 5Z" fill="#fff6ee" stroke="#e8845f" strokeWidth="1.5" />
        <circle cx="9.4" cy="11.4" r="1.1" fill="#5a4a7d" />
        <circle cx="14.6" cy="11.4" r="1.1" fill="#5a4a7d" />
        <path d="M11 14.4h2l-1 1.1Z" fill="#f2845c" />
      </svg>
    </span>
  )
}

export default function SearchBar({ value, onChange, onSubmit, loading }: Props) {
  const [suggestions, setSuggestions] = useState<Suggest[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const wrapRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const dismissedRef = useRef<string | null>(null)

  useEffect(() => {
    const q = value.trim()
    if (!q) {
      setSuggestions([])
      setOpen(false)
      return
    }
    setSuggestions(localSuggestions(q))
    setActive(-1)
    let alive = true
    const id = window.setTimeout(async () => {
      try {
        const remote = await fetchSuggestions(q)
        if (!alive || dismissedRef.current === q) return
        const seen = new Set<string>()
        const merged = [...remote, ...localSuggestions(q, 2)].filter((s) => {
          const key = s.login.toLowerCase()
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })
        setSuggestions(merged.slice(0, 7))
        if (dismissedRef.current !== q) setOpen(true)
      } catch {
        if (alive && dismissedRef.current !== q) setOpen(true)
      }
    }, 320)
    return () => {
      alive = false
      window.clearTimeout(id)
    }
  }, [value])

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const pick = (name: string) => {
    dismissedRef.current = name.trim()
    onChange(name)
    setOpen(false)
    onSubmit(name)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) {
      if (e.key === 'Escape') setOpen(false)
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    } else if (e.key === 'Escape') {
      setOpen(false)
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault()
      pick(suggestions[active].login)
    }
  }

  return (
    <div ref={wrapRef} className="relative z-40 mx-auto w-full max-w-2xl">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          dismissedRef.current = value.trim()
          setOpen(false)
          if (value.trim()) onSubmit(value)
        }}
        className="clay flex items-center gap-2 p-2 pl-3"
      >
        <CatMark />
        <div className="relative flex min-w-0 flex-1 items-center">
          <span className="pointer-events-none shrink-0 text-base font-bold text-muted">@</span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => {
              dismissedRef.current = null
              onChange(e.target.value)
              setOpen(true)
            }}
            onFocus={() => value.trim() && setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder="type a GitHub username…"
            spellCheck={false}
            autoComplete="off"
            aria-label="GitHub username"
            className="w-full bg-transparent px-1.5 py-3 text-base font-bold text-ink outline-none placeholder:font-semibold placeholder:text-muted/70 sm:text-lg"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="group relative shrink-0 rounded-[1.35rem] bg-gradient-to-br from-[#ffb37b] to-[#ef4f7c] px-5 py-3 text-sm font-extrabold text-white shadow-[5px_5px_12px_rgba(239,79,124,0.35),-3px_-3px_10px_rgba(255,255,255,0.8)] transition disabled:opacity-50 sm:px-6 sm:text-base"
        >
          {loading ? (
            <motion.span
              className="block h-5 w-5 rounded-full border-[3px] border-white/40 border-t-white"
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
            />
          ) : (
            'Rate it'
          )}
        </button>
      </form>

      <AnimatePresence>
        {open && suggestions.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="clay absolute inset-x-0 top-[calc(100%+0.75rem)] z-50 max-h-80 overflow-y-auto p-2"
          >
            {suggestions.map((s, i) => (
              <li key={s.login}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(s.login)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                    active === i ? 'bg-white/85 shadow-[inset_2px_2px_5px_rgba(159,174,197,0.25)]' : 'hover:bg-white/60'
                  }`}
                >
                  <img
                    src={s.avatar_url}
                    alt=""
                    loading="lazy"
                    className="h-9 w-9 rounded-xl object-cover shadow-[2px_2px_6px_rgba(159,174,197,0.45)]"
                  />
                  <span className="truncate font-bold text-ink">{s.login}</span>
                  <span className="ml-auto text-xs font-bold text-muted/70">{active === i ? '↵ rate' : 'view'}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

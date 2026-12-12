import { motion } from 'framer-motion'

type Props = {
  value: number
  delay?: number
  gradient: [string, string]
  height?: number
}

export default function SliderBar({ value, delay = 0, gradient, height = 16 }: Props) {
  const pct = Math.max(2, Math.min(100, Math.round(value * 100)))
  return (
    <div
      className="relative w-full overflow-visible rounded-full bg-[#e6ebf6]"
      style={{
        height,
        boxShadow:
          'inset 3px 3px 7px rgba(159,174,197,0.55), inset -3px -3px 7px rgba(255,255,255,0.95)',
      }}
    >
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{
          background: `linear-gradient(90deg, ${gradient[0]}, ${gradient[1]})`,
          boxShadow: `0 3px 10px ${gradient[1]}55`,
        }}
        initial={{ width: '0%' }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.span
          className="absolute right-0 top-1/2 rounded-full border-2 border-white/80"
          style={{
            width: height + 4,
            height: height + 4,
            x: '50%',
            y: '-50%',
            background: `linear-gradient(145deg, #ffffff, ${gradient[0]})`,
            boxShadow: '2px 2px 6px rgba(120,135,175,0.5), -2px -2px 5px rgba(255,255,255,0.9)',
          }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: delay + 0.75, type: 'spring', stiffness: 300, damping: 16 }}
        />
      </motion.div>
    </div>
  )
}

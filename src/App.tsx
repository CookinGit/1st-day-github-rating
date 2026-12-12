import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import Intro from './components/Intro'
import MainScreen from './components/MainScreen'

function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div
        className="absolute -left-24 top-[-10%] h-[420px] w-[420px] rounded-full bg-[#ffe0c7] opacity-60 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 24, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute right-[-8%] top-[6%] h-[460px] w-[460px] rounded-full bg-[#dbe8ff] opacity-70 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, 30, 0] }}
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[-12%] left-[30%] h-[420px] w-[420px] rounded-full bg-[#ffe2ee] opacity-70 blur-3xl"
        animate={{ x: [0, 26, 0], y: [0, -22, 0] }}
        transition={{ duration: 21, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}

export default function App() {
  const [intro, setIntro] = useState(true)

  return (
    <div className="relative min-h-screen">
      <Background />
      <AnimatePresence>{intro && <Intro key="intro" onDone={() => setIntro(false)} />}</AnimatePresence>
      {!intro && (
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }}>
          <MainScreen />
        </motion.div>
      )}
    </div>
  )
}

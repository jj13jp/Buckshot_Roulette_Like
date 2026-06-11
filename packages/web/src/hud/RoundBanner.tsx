import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useGameStore } from '@/stores/gameStore'

export function RoundBanner() {
  const roundEvent = useGameStore((s) => s.roundEvent)
  const [display, setDisplay] = useState<{ round: number; key: number } | null>(null)

  useEffect(() => {
    if (!roundEvent) return
    setDisplay({ round: roundEvent.round, key: roundEvent.id })
    const t = setTimeout(() => setDisplay(null), 2400)
    return () => clearTimeout(t)
  }, [roundEvent])

  return (
    <AnimatePresence>
      {display && (
        <motion.div
          key={display.key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/40"
        >
          <motion.div
            initial={{ scale: 1.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 18 }}
            className="flex flex-col items-center gap-2"
          >
            <div className="text-[11px] uppercase tracking-[0.7em] text-ash-text">Round</div>
            <div
              className="text-[10rem] font-bold leading-none text-blood-bright animate-flicker"
              style={{ textShadow: '0 0 80px rgba(220,38,38,0.85), 0 0 24px rgba(220,38,38,0.5)' }}
            >
              {display.round}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

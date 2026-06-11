import type { Phase } from '@bsr/game-core'
import { AnimatePresence, motion } from 'framer-motion'

interface Props {
  phase: Phase
}

/**
 * 画面上部中央に「YOUR TURN / DEALER'S TURN」を表示し、
 * ターン交代を一目で分かるようにする。
 */
export function TurnBanner({ phase }: Props) {
  const turn =
    phase === 'player-turn'
      ? { key: 'p', text: 'YOUR TURN', cls: 'text-blood-bright border-blood-bright/60' }
      : phase === 'dealer-turn'
        ? { key: 'd', text: "DEALER'S TURN", cls: 'text-ash-text border-ash-border' }
        : null

  return (
    <div className="pointer-events-none absolute inset-x-0 top-6 z-20 flex justify-center">
      <AnimatePresence mode="wait">
        {turn && (
          <motion.div
            key={turn.key}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className={`no-select rounded-full border bg-black/60 px-5 py-1.5 text-xs font-bold uppercase tracking-[0.3em] backdrop-blur ${turn.cls}`}
          >
            {turn.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

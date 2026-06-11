import type { Actor } from '@bsr/game-core'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'

interface Props {
  winner: Actor | null
  onRestart: () => void
}

/** ゲーム終了時の勝敗オーバーレイ。 */
export function ResultOverlay({ winner, onRestart }: Props) {
  return (
    <AnimatePresence>
      {winner && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black/85 backdrop-blur"
        >
          <motion.div
            initial={{ scale: 0.8, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 18 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="text-[10px] uppercase tracking-[0.5em] text-ash-text">Game Over</div>
            <div
              className={
                winner === 'player'
                  ? 'text-5xl font-bold uppercase tracking-widest text-blood-bright animate-flicker'
                  : 'text-5xl font-bold uppercase tracking-widest text-ash-text'
              }
            >
              {winner === 'player' ? 'You Survive' : 'You Are Dead'}
            </div>
            <Button variant="blood" onClick={onRestart} className="mt-2">
              もう一度
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

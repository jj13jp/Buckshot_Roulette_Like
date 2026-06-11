import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useGameStore } from '@/stores/gameStore'

/**
 * 実弾命中時に全画面を赤くフラッシュさせる被弾演出。
 * 自分の被弾は濃く、ディーラーの被弾は淡い赤縁で表現する。
 */
export function DamageFlash() {
  const shotEvent = useGameStore((s) => s.shotEvent)
  const [flash, setFlash] = useState<{ id: number; self: boolean } | null>(null)

  useEffect(() => {
    if (shotEvent?.result === 'live') {
      setFlash({ id: shotEvent.id, self: shotEvent.victim === 'player' })
    }
  }, [shotEvent])

  return (
    <AnimatePresence>
      {flash && (
        <motion.div
          key={flash.id}
          className="pointer-events-none absolute inset-0 z-40"
          initial={{ opacity: flash.self ? 0.85 : 0.4 }}
          animate={{ opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: flash.self ? 0.6 : 0.35, ease: 'easeOut' }}
          onAnimationComplete={() => setFlash(null)}
          style={{
            background: flash.self
              ? 'radial-gradient(circle, rgba(180,0,0,0.55) 0%, rgba(120,0,0,0.9) 100%)'
              : 'radial-gradient(circle, rgba(120,0,0,0) 55%, rgba(160,0,0,0.6) 100%)',
          }}
        />
      )}
    </AnimatePresence>
  )
}

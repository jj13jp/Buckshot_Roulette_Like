import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ITEM_META } from '@/lib/itemMeta'
import { useGameStore } from '@/stores/gameStore'

interface PopupData {
  id: number
  actorLabel: string
  icon: string
  label: string
  description: string
}

/**
 * アイテム使用時に画面中央へアイコン＋効果テキストをポップ表示する。
 * プレイヤー／ディーラー両方の使用を見せ、誰が何を使ったか分かるようにする。
 */
export function ItemPopup() {
  const itemEvent = useGameStore((s) => s.itemEvent)
  const [popup, setPopup] = useState<PopupData | null>(null)

  useEffect(() => {
    if (!itemEvent) return
    const meta = ITEM_META[itemEvent.item]
    setPopup({
      id: itemEvent.id,
      actorLabel: itemEvent.actor === 'player' ? 'YOU' : 'DEALER',
      icon: meta.icon,
      label: meta.label,
      description: meta.description,
    })
    const t = window.setTimeout(() => setPopup(null), 1400)
    return () => window.clearTimeout(t)
  }, [itemEvent])

  return (
    <AnimatePresence>
      {popup && (
        <motion.div
          key={popup.id}
          className="pointer-events-none absolute inset-x-0 top-1/3 z-40 flex justify-center"
          initial={{ opacity: 0, scale: 0.7, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -10 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
        >
          <div className="no-select flex flex-col items-center gap-2 rounded-lg border border-blood-bright/50 bg-black/80 px-8 py-5 backdrop-blur">
            <span className="text-[9px] uppercase tracking-[0.4em] text-ash-text">
              {popup.actorLabel} used
            </span>
            <span className="emoji text-5xl leading-none">{popup.icon}</span>
            <span className="text-sm font-bold uppercase tracking-widest text-white">
              {popup.label}
            </span>
            <span className="text-[11px] text-ash-text">{popup.description}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

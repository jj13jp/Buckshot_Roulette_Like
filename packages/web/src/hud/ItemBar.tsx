import type { ItemType } from '@bsr/game-core'
import { cn } from '@/lib/cn'
import { ITEM_META } from '@/lib/itemMeta'

interface Props {
  items: ItemType[]
  /** クリックで使用可能か（プレイヤーのターンのみ） */
  interactive: boolean
  onUse?: (item: ItemType, index: number) => void
  /** バーの横並び方向（左寄せHUD or 右寄せHUD） */
  align: 'left' | 'right'
  /** 説明カードを出す方向。上部HUDは 'bottom'、下部HUDは 'top'。 */
  tooltipSide: 'top' | 'bottom'
}

/**
 * 手札のアイテムを横並びで表示する。プレイヤー用はクリックで使用。
 * ホバーすると独自の説明カードを表示する（ブラウザのtitleは使わない）。
 * カードは HUD の端に揃え、tooltipSide で上下方向を制御して画面外への
 * はみ出しを防ぐ。
 */
export function ItemBar({ items, interactive, onUse, align, tooltipSide }: Props) {
  return (
    <div className={cn('no-select flex gap-2', align === 'right' && 'flex-row-reverse')}>
      {items.length === 0 && (
        <span className="text-[10px] uppercase tracking-widest text-ash-border">no items</span>
      )}
      {items.map((item, i) => {
        const meta = ITEM_META[item]
        return (
          <div key={`${item}-${i}`} className="group relative">
            <button
              type="button"
              // disabled属性は使わない（無効化要素はホバーを受けず説明カードが出ないため）。
              // クリックの可否は onClick の有無で制御する。
              onClick={interactive ? () => onUse?.(item, i) : undefined}
              className={cn(
                'no-select flex h-12 w-12 flex-col items-center justify-center rounded border bg-ash-panel/80 backdrop-blur transition-all',
                interactive
                  ? 'border-ash-border hover:border-blood-bright hover:bg-blood-dim cursor-pointer'
                  : 'border-ash-border/50 opacity-70 cursor-default',
              )}
            >
              <span className="emoji text-xl leading-none">{meta.icon}</span>
            </button>

            {/* ホバー説明カード */}
            <div
              role="tooltip"
              className={cn(
                'pointer-events-none absolute z-50 w-44 rounded-md border border-blood-bright/50 bg-black/90 p-3 opacity-0 shadow-xl shadow-black/60 backdrop-blur transition-opacity duration-150 group-hover:opacity-100',
                // 水平：HUDの端に揃えて画面外へのはみ出しを防ぐ
                align === 'right' ? 'right-0' : 'left-0',
                // 垂直：上部HUDは下へ、下部HUDは上へ
                tooltipSide === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2',
              )}
            >
              <div className="flex items-center gap-2">
                <span className="emoji text-base leading-none">{meta.icon}</span>
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  {meta.label}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-ash-text">{meta.description}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

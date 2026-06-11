import type { GameState } from '@bsr/game-core'
import { cn } from '@/lib/cn'

interface Props {
  game: GameState
}

/**
 * 残弾の本数（実弾/空砲）と、虫眼鏡で判明している次弾を表示する。
 * 弾の「順序」は公開しない（カウントのみ）。
 */
export function ShellTracker({ game }: Props) {
  const remaining = game.chamber.length
  const live = game.chamber.filter((s) => s === 'live').length
  const blank = remaining - live

  return (
    <div className="no-select flex flex-col items-center gap-2">
      <div className="text-[10px] uppercase tracking-[0.3em] text-ash-text">
        Chamber · 残弾 {remaining}
      </div>
      <div className="flex gap-4">
        <Count label="実弾" value={live} tone="blood" />
        <Count label="空砲" value={blank} tone="ash" />
      </div>
      {game.knownNextShell && (
        <div
          className={cn(
            'mt-1 rounded border px-3 py-1 text-xs uppercase tracking-widest animate-flicker',
            game.knownNextShell === 'live'
              ? 'border-blood-bright text-blood-bright'
              : 'border-ash-text text-ash-text',
          )}
        >
          次弾: {game.knownNextShell === 'live' ? '実弾' : '空砲'}
        </div>
      )}
    </div>
  )
}

function Count({ label, value, tone }: { label: string; value: number; tone: 'blood' | 'ash' }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {Array.from({ length: value }, (_, i) => (
          <span
            key={i}
            className={cn(
              'inline-block h-4 w-2 rounded-sm',
              tone === 'blood' ? 'bg-blood-bright' : 'bg-ash-text/50',
            )}
          />
        ))}
        {value === 0 && <span className="text-ash-border">—</span>}
      </div>
      <span className="text-[10px] uppercase tracking-wider text-ash-text">
        {label} {value}
      </span>
    </div>
  )
}

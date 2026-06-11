import type { GameState } from '@bsr/game-core'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { ShellTracker } from './ShellTracker'

interface Props {
  game: GameState
  onShoot: (target: 'self' | 'opponent') => void
}

/** 画面中央：ラウンド情報・残弾・発砲アクション・ディーラー思考表示。 */
export function CenterStage({ game, onShoot }: Props) {
  const isPlayerTurn = game.phase === 'player-turn'
  const isDealerTurn = game.phase === 'dealer-turn'

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="no-select flex items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-ash-text">
        <span>Round {game.round}</span>
        <span className="text-ash-border">/ 3</span>
        <span className="ml-2 text-blood-bright">●{game.playerWins}</span>
        <span className="text-ash-text">●{game.dealerWins}</span>
      </div>

      <ShellTracker game={game} />

      {game.sawActive && (
        <div className="no-select rounded border border-blood-bright px-3 py-1 text-[10px] uppercase tracking-widest text-blood-bright animate-pulse-blood">
          ノコギリ装着中 — 次の一撃 ×2
        </div>
      )}

      <div className="flex h-14 items-center">
        {isPlayerTurn && (
          <div className="flex gap-4">
            <Button variant="default" onClick={() => onShoot('self')}>
              自分を撃つ
            </Button>
            <Button variant="blood" onClick={() => onShoot('opponent')}>
              ディーラーを撃つ
            </Button>
          </div>
        )}
        {isDealerTurn && (
          <div
            className={cn(
              'no-select text-sm uppercase tracking-[0.3em] text-ash-text animate-flicker',
            )}
          >
            ディーラーのターン…
          </div>
        )}
      </div>
    </div>
  )
}

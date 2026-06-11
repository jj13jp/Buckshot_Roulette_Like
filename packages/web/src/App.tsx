import { useEffect } from 'react'
import { ActionLog } from '@/hud/ActionLog'
import { CenterStage } from '@/hud/CenterStage'
import { CombatantHUD } from '@/hud/CombatantHUD'
import { DamageFlash } from '@/hud/DamageFlash'
import { ItemBar } from '@/hud/ItemBar'
import { ItemPopup } from '@/hud/ItemPopup'
import { ResultOverlay } from '@/hud/ResultOverlay'
import { RoundBanner } from '@/hud/RoundBanner'
import { TurnBanner } from '@/hud/TurnBanner'
import { playBlankShot, playHit, playItemUse, playLiveShot, unlockAudio } from '@/lib/audio'
import { GameCanvas } from '@/scene/GameCanvas'
import { useGameStore } from '@/stores/gameStore'

/** ディーラーが1手指すまでの演出間隔(ms) */
const DEALER_STEP_DELAY = 950

export default function App() {
  const game = useGameStore((s) => s.game)
  const shotEvent = useGameStore((s) => s.shotEvent)
  const itemEvent = useGameStore((s) => s.itemEvent)
  const newGame = useGameStore((s) => s.newGame)
  const playerShoot = useGameStore((s) => s.playerShoot)
  const playerUseItem = useGameStore((s) => s.playerUseItem)
  const dealerStep = useGameStore((s) => s.dealerStep)

  // ディーラーのターンを一定間隔で1手ずつ自動進行させる
  useEffect(() => {
    if (game.phase !== 'dealer-turn') return
    const t = setTimeout(dealerStep, DEALER_STEP_DELAY)
    return () => clearTimeout(t)
  }, [game, dealerStep])

  // 発砲サウンド（被弾時は衝撃音を重ねる）
  useEffect(() => {
    if (!shotEvent) return
    if (shotEvent.result === 'live') {
      playLiveShot()
      playHit()
    } else {
      playBlankShot()
    }
  }, [shotEvent])

  // アイテム使用サウンド
  useEffect(() => {
    if (!itemEvent) return
    playItemUse()
  }, [itemEvent])

  const onShoot = (target: 'self' | 'opponent') => {
    unlockAudio()
    playerShoot(target)
  }
  const onUseItem = (item: Parameters<typeof playerUseItem>[0]) => {
    unlockAudio()
    playerUseItem(item)
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {/* 背景：3Dシーン（操作はHUDが受けるので pointer-events-none） */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <GameCanvas />
      </div>

      {/* ターンバナー */}
      <TurnBanner phase={game.phase} />

      {/* 上部：ディーラー */}
      <div className="absolute left-0 right-0 top-0 z-10 flex items-start justify-between p-6">
        <CombatantHUD
          name="Dealer"
          combatant={game.dealer}
          active={game.phase === 'dealer-turn'}
          align="left"
        />
        <ItemBar items={game.dealer.items} interactive={false} align="right" tooltipSide="bottom" />
      </div>

      {/* 中央下寄り：ステージ（3Dのテーブルを隠さないよう下部に配置） */}
      <div className="pointer-events-none absolute inset-x-0 bottom-28 z-10 flex items-end justify-center">
        <div className="pointer-events-auto">
          <CenterStage game={game} onShoot={onShoot} />
        </div>
      </div>

      {/* 左下：ログ */}
      <div className="absolute bottom-6 left-6 z-10">
        <ActionLog log={game.log} />
      </div>

      {/* 下部：プレイヤー */}
      <div className="absolute bottom-6 right-6 z-10 flex flex-col items-end gap-3">
        <ItemBar
          items={game.player.items}
          interactive={game.phase === 'player-turn'}
          onUse={onUseItem}
          align="right"
          tooltipSide="top"
        />
        <CombatantHUD
          name="You"
          combatant={game.player}
          active={game.phase === 'player-turn'}
          align="right"
        />
      </div>

      {/* 演出オーバーレイ */}
      <RoundBanner />
      <DamageFlash />
      <ItemPopup />

      <ResultOverlay winner={game.winner} onRestart={newGame} />
    </div>
  )
}

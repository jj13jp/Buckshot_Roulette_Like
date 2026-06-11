import {
  type Actor,
  createGame,
  type DealerAction,
  type GameState,
  type ItemType,
  shoot,
  stepDealer,
  type Target,
  useItem,
} from '@bsr/game-core'
import { create } from 'zustand'

/** 発砲演出のための直近の発砲イベント */
export interface ShotEvent {
  /** 発砲ごとに増えるID（3Dシーン・演出が変化を検知する） */
  id: number
  shooter: Actor
  target: Target
  /** 弾を受けた側 */
  victim: Actor
  /** 命中したのが実弾か空砲か */
  result: 'live' | 'blank'
}

/** アイテム使用演出のための直近のアイテムイベント */
export interface ItemEvent {
  id: number
  actor: Actor
  item: ItemType
}

/** ラウンド開始演出のためのイベント */
export interface RoundEvent {
  id: number
  round: number
}

/**
 * ゲーム状態をUIに供給するストア。
 *
 * 現状(Phase 1)は game-core を直接呼んでローカルで状態遷移する。
 * 将来(Phase 2)のマルチプレイヤー化では、各アクションの中身を
 * 「game-core 呼び出し」から「WebSocket送信 → サーバーからの新stateで置換」に
 * 差し替えるだけでよいよう、アクションを薄いラッパーにしている。
 */
interface GameStore {
  game: GameState
  /** ディーラーが直前に行ったアクション（演出用） */
  lastDealerAction: DealerAction | null
  /** 直近の発砲イベント（3D・被弾演出用） */
  shotEvent: ShotEvent | null
  /** 直近のアイテム使用イベント（演出用） */
  itemEvent: ItemEvent | null
  /** ラウンド開始イベント（演出用） */
  roundEvent: RoundEvent | null

  newGame: () => void
  playerShoot: (target: Target) => void
  playerUseItem: (item: ItemType) => void
  /** ディーラーのターンを1手だけ進める（UIが間隔をあけて呼ぶ） */
  dealerStep: () => void
}

/** 発射された弾（chamber先頭）が実弾か空砲かを判定する。 */
function firedShell(before: GameState): 'live' | 'blank' {
  return before.chamber[0] === 'live' ? 'live' : 'blank'
}

/** 発砲の被弾者を求める。 */
function shotVictim(shooter: Actor, target: Target): Actor {
  if (target === 'self') return shooter
  return shooter === 'player' ? 'dealer' : 'player'
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: createGame(),
  lastDealerAction: null,
  shotEvent: null,
  itemEvent: null,
  roundEvent: { id: 0, round: 1 },

  newGame: () =>
    set((s) => ({
      game: createGame(),
      lastDealerAction: null,
      shotEvent: null,
      itemEvent: null,
      roundEvent: { id: (s.roundEvent?.id ?? 0) + 1, round: 1 },
    })),

  playerShoot: (target) => {
    const { game, shotEvent, roundEvent } = get()
    if (game.phase !== 'player-turn') return
    const nextGame = shoot(game, 'player', target)
    const roundChanged = nextGame.round !== game.round
    set({
      game: nextGame,
      lastDealerAction: null,
      shotEvent: {
        id: (shotEvent?.id ?? 0) + 1,
        shooter: 'player',
        target,
        victim: shotVictim('player', target),
        result: firedShell(game),
      },
      ...(roundChanged && { roundEvent: { id: (roundEvent?.id ?? 0) + 1, round: nextGame.round } }),
    })
  },

  playerUseItem: (item) => {
    const { game, itemEvent } = get()
    if (game.phase !== 'player-turn') return
    // biome-ignore lint/correctness/useHookAtTopLevel: useItem is a pure game-core function, not a React hook
    const nextGame = useItem(game, 'player', item)
    // 手札に無い等で使えなかった場合は何もしない
    if (nextGame === game) return
    set({
      game: nextGame,
      itemEvent: { id: (itemEvent?.id ?? 0) + 1, actor: 'player', item },
    })
  },

  dealerStep: () => {
    const { game, shotEvent, itemEvent, roundEvent } = get()
    if (game.phase !== 'dealer-turn') return
    const { state, action } = stepDealer(game)
    const roundChanged = state.round !== game.round
    if (action.kind === 'shoot') {
      set({
        game: state,
        lastDealerAction: action,
        shotEvent: {
          id: (shotEvent?.id ?? 0) + 1,
          shooter: 'dealer',
          target: action.target,
          victim: shotVictim('dealer', action.target),
          result: firedShell(game),
        },
        ...(roundChanged && { roundEvent: { id: (roundEvent?.id ?? 0) + 1, round: state.round } }),
      })
    } else {
      set({
        game: state,
        lastDealerAction: action,
        itemEvent: {
          id: (itemEvent?.id ?? 0) + 1,
          actor: 'dealer',
          item: action.item,
        },
        ...(roundChanged && { roundEvent: { id: (roundEvent?.id ?? 0) + 1, round: state.round } }),
      })
    }
  },
}))

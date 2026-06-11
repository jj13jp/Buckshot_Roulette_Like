import { cloneState } from './clone'
import { type DealerAction, decideDealerAction } from './dealer-ai'
import { applyItem, itemLabel } from './items'
import { type Rng, randInt } from './rng'
import { generateChamber } from './shells'
import type { Actor, GameState, ItemType, Target } from './types'

const MAX_ITEMS = 8
const ALL_ITEMS: ItemType[] = ['handcuffs', 'cigarette', 'beer', 'magnifier', 'saw']

/** ラウンドごとの最大HP（1始まりのindexに合わせて先頭はダミー） */
const MAX_HP_BY_ROUND = [0, 2, 4, 6]
/** ラウンドごとの配布アイテム数 */
const ITEMS_BY_ROUND = [0, 2, 3, 4]

function dealItems(rng: Rng, count: number): ItemType[] {
  const items: ItemType[] = []
  for (let i = 0; i < count; i++) {
    items.push(ALL_ITEMS[randInt(rng, 0, ALL_ITEMS.length - 1)]!)
  }
  return items
}

/** 指定ラウンドの開始状態を作る。勝敗数は引き継ぐ。 */
function startRound(
  carry: Pick<GameState, 'playerWins' | 'dealerWins'>,
  round: number,
  rng: Rng,
): GameState {
  const { chamber, live, blank } = generateChamber(rng)
  const maxHp = MAX_HP_BY_ROUND[round]!
  const itemCount = ITEMS_BY_ROUND[round]!
  return {
    phase: 'player-turn',
    round,
    playerWins: carry.playerWins,
    dealerWins: carry.dealerWins,
    chamber,
    loadInfo: { live, blank },
    knownNextShell: null,
    sawActive: false,
    player: { hp: maxHp, maxHp, items: dealItems(rng, itemCount).slice(0, MAX_ITEMS), cuffed: false },
    dealer: { hp: maxHp, maxHp, items: dealItems(rng, itemCount).slice(0, MAX_ITEMS), cuffed: false },
    log: [`ラウンド${round}開始（実弾${live} / 空砲${blank}）`],
    winner: null,
  }
}

/** 新規ゲームを開始する。 */
export function createGame(rng: Rng = Math.random): GameState {
  return startRound({ playerWins: 0, dealerWins: 0 }, 1, rng)
}

/** chamberが空になったとき、ラウンド内で再装填しアイテムを配る。 */
function reloadChamber(state: GameState, rng: Rng): void {
  const { chamber, live, blank } = generateChamber(rng)
  state.chamber = chamber
  state.loadInfo = { live, blank }
  state.knownNextShell = null
  const dealt = ITEMS_BY_ROUND[state.round]!
  for (const c of [state.player, state.dealer]) {
    c.items = [...c.items, ...dealItems(rng, dealt)].slice(0, MAX_ITEMS)
  }
  state.log.push(`再装填（実弾${live} / 空砲${blank}）`)
}

/** ターンを相手に渡す。相手がcuffedなら解除してターンを維持する。 */
function passTurn(state: GameState, actor: Actor): void {
  const otherKey = actor === 'player' ? 'dealer' : 'player'
  const other = state[otherKey]
  if (other.cuffed) {
    other.cuffed = false
    state.log.push(`${otherKey === 'player' ? 'プレイヤー' : 'ディーラー'}は手錠でターンをスキップ`)
    state.phase = actor === 'player' ? 'player-turn' : 'dealer-turn'
  } else {
    state.phase = otherKey === 'player' ? 'player-turn' : 'dealer-turn'
  }
}

/** ラウンド決着処理。死亡した側の相手を勝者とする。 */
function resolveRound(state: GameState, deadActor: Actor, rng: Rng): GameState {
  const winnerActor: Actor = deadActor === 'player' ? 'dealer' : 'player'
  if (winnerActor === 'player') state.playerWins++
  else state.dealerWins++

  state.log.push(
    `ラウンド${state.round}は${winnerActor === 'player' ? 'プレイヤー' : 'ディーラー'}の勝利`,
  )

  // ディーラーが勝った → 即ゲームオーバー
  if (winnerActor === 'dealer') {
    state.phase = 'game-over'
    state.winner = 'dealer'
    return state
  }

  // プレイヤーが全ラウンドを制覇
  const maxRound = MAX_HP_BY_ROUND.length - 1
  if (state.round >= maxRound) {
    state.phase = 'game-over'
    state.winner = 'player'
    return state
  }

  // 次のラウンドへ
  return startRound(state, state.round + 1, rng)
}

/**
 * 発砲する。actor が target（自分/相手）に向けて先頭の弾を撃つ。
 */
export function shoot(
  state: GameState,
  actor: Actor,
  target: Target,
  rng: Rng = Math.random,
): GameState {
  if (state.phase === 'game-over') return state
  const shell = state.chamber[0]
  if (shell === undefined) return state

  const next = cloneState(state)
  next.chamber.shift()
  next.knownNextShell = null

  const damage = shell === 'live' ? (next.sawActive ? 2 : 1) : 0
  next.sawActive = false

  const victimKey: Actor = target === 'self' ? actor : actor === 'player' ? 'dealer' : 'player'
  const victim = next[victimKey]
  victim.hp = Math.max(0, victim.hp - damage)

  const actorLabel = actor === 'player' ? 'プレイヤー' : 'ディーラー'
  const shellLabel = shell === 'live' ? '実弾' : '空砲'
  const targetLabel = target === 'self' ? '自分' : '相手'
  next.log.push(`${actorLabel}は${targetLabel}に発砲 → ${shellLabel}`)

  // 死亡判定
  if (victim.hp <= 0) {
    return resolveRound(next, victimKey, rng)
  }

  // ターン継続判定：自分に空砲を撃った場合のみ継続
  const continues = target === 'self' && shell === 'blank'
  if (!continues) {
    passTurn(next, actor)
  }

  // 弾切れなら再装填
  if (next.chamber.length === 0) {
    reloadChamber(next, rng)
  }

  return next
}

/**
 * 手札のアイテムを使用する。手札になければ state を変えずに返す。
 */
export function useItem(
  state: GameState,
  actor: Actor,
  item: ItemType,
  rng: Rng = Math.random,
): GameState {
  const hand = actor === 'player' ? state.player.items : state.dealer.items
  if (!hand.includes(item)) return state

  // 効果適用
  const next = applyItem(state, actor, item)

  // 手札から1つ除去
  const handRef = actor === 'player' ? next.player.items : next.dealer.items
  const idx = handRef.indexOf(item)
  if (idx >= 0) handRef.splice(idx, 1)

  // ビールで弾切れになった場合は再装填
  if (next.chamber.length === 0 && next.phase !== 'game-over') {
    reloadChamber(next, rng)
  }

  void itemLabel
  return next
}

/** ディーラーの1アクションだけ適用する（UIで段階的に見せたい場合に使う）。 */
export function stepDealer(
  state: GameState,
  rng: Rng = Math.random,
): { state: GameState; action: DealerAction } {
  const action = decideDealerAction(state, rng)
  const nextState =
    action.kind === 'shoot'
      ? shoot(state, 'dealer', action.target, rng)
      : useItem(state, 'dealer', action.item, rng)
  return { state: nextState, action }
}

/**
 * ディーラーのターンが終わる（player-turn か game-over になる）まで一括実行する。
 * 無限ループ防止に上限を設ける。
 */
export function playDealerTurn(state: GameState, rng: Rng = Math.random): GameState {
  let current = state
  let guard = 0
  while (current.phase === 'dealer-turn' && guard < 50) {
    current = stepDealer(current, rng).state
    guard++
  }
  return current
}

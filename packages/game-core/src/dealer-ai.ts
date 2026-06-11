import type { Rng } from './rng'
import type { GameState, ItemType, Target } from './types'

/** ディーラーが選択する行動 */
export type DealerAction = { kind: 'shoot'; target: Target } | { kind: 'item'; item: ItemType }

/**
 * ディーラーの次の1手を決定する（純粋関数）。
 * engine 側でこのアクションを useItem / shoot に変換して適用し、
 * まだ dealer-turn が続くなら再度この関数を呼ぶ。
 */
export function decideDealerAction(state: GameState, rng: Rng): DealerAction {
  const { dealer, player, chamber, knownNextShell } = state
  const has = (item: ItemType) => dealer.items.includes(item)

  // 1. 瀕死ならタバコで回復
  if (dealer.hp === 1 && dealer.hp < dealer.maxHp && has('cigarette')) {
    return { kind: 'item', item: 'cigarette' }
  }

  // 2. 弾が判明している場合の最適行動
  if (knownNextShell === 'live') {
    // ノコギリを持っていてプレイヤーを倒しきれるなら切る
    if (has('saw') && !state.sawActive && player.hp >= 2) {
      return { kind: 'item', item: 'saw' }
    }
    return { kind: 'shoot', target: 'opponent' }
  }
  if (knownNextShell === 'blank') {
    return { kind: 'shoot', target: 'self' }
  }

  // 3. 弾が不明：虫眼鏡で確認
  if (has('magnifier')) {
    return { kind: 'item', item: 'magnifier' }
  }

  // 4. 手錠でプレイヤーのターンを止める（たまに）
  if (has('handcuffs') && !player.cuffed && rng() < 0.5) {
    return { kind: 'item', item: 'handcuffs' }
  }

  // 5. 情報なし：確率で判断して撃つ
  const liveRatio = countLive(chamber) / chamber.length
  if (liveRatio > 0.5) {
    return { kind: 'shoot', target: 'opponent' }
  }
  if (liveRatio < 0.5) {
    return { kind: 'shoot', target: 'self' }
  }
  // 五分五分ならランダム
  return { kind: 'shoot', target: rng() < 0.5 ? 'opponent' : 'self' }
}

function countLive(chamber: GameState['chamber']): number {
  return chamber.filter((s) => s === 'live').length
}

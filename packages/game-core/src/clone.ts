import type { GameState } from './types'

/** GameState のディープコピーを返す（不変更新のため）。 */
export function cloneState(s: GameState): GameState {
  return {
    ...s,
    chamber: s.chamber.slice(),
    loadInfo: { ...s.loadInfo },
    player: { ...s.player, items: s.player.items.slice() },
    dealer: { ...s.dealer, items: s.dealer.items.slice() },
    log: s.log.slice(),
  }
}

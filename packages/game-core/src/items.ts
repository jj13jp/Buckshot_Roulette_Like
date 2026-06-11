import { cloneState } from './clone'
import type { Actor, GameState, ItemType } from './types'

const ITEM_LABEL: Record<ItemType, string> = {
  handcuffs: '手錠',
  cigarette: 'タバコ',
  beer: 'ビール',
  magnifier: '虫眼鏡',
  saw: 'ノコギリ',
}

export function itemLabel(item: ItemType): string {
  return ITEM_LABEL[item]
}

/**
 * アイテムの効果を state に適用して新しい state を返す（純粋関数）。
 * 手札からの除去や使用可否の判定は engine 側で行う。
 */
export function applyItem(state: GameState, actor: Actor, item: ItemType): GameState {
  const next = cloneState(state)
  const self = actor === 'player' ? next.player : next.dealer
  const opponent = actor === 'player' ? next.dealer : next.player
  const who = actor === 'player' ? 'プレイヤー' : 'ディーラー'

  switch (item) {
    case 'cigarette':
      self.hp = Math.min(self.maxHp, self.hp + 1)
      next.log.push(`${who}はタバコを吸った（HP回復）`)
      break

    case 'magnifier':
      next.knownNextShell = next.chamber[0] ?? null
      next.log.push(`${who}は虫眼鏡で弾を確認した`)
      break

    case 'beer': {
      const ejected = next.chamber.shift() ?? null
      next.knownNextShell = null
      next.log.push(
        `${who}はビールを飲んで弾を排出した${
          ejected ? `（${ejected === 'live' ? '実弾' : '空砲'}）` : ''
        }`,
      )
      break
    }

    case 'saw':
      next.sawActive = true
      next.log.push(`${who}はノコギリで銃身を切り詰めた（次の一撃が2倍）`)
      break

    case 'handcuffs':
      opponent.cuffed = true
      next.log.push(`${who}は手錠で相手のターンを封じた`)
      break
  }

  return next
}

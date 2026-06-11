import type { ItemType } from '@bsr/game-core'

export interface ItemMeta {
  label: string
  icon: string
  description: string
}

export const ITEM_META: Record<ItemType, ItemMeta> = {
  handcuffs: {
    label: '手錠',
    icon: '🔗',
    description: '相手の次のターンをスキップさせる',
  },
  cigarette: {
    label: 'タバコ',
    icon: '🚬',
    description: 'HPを1回復する',
  },
  beer: {
    label: 'ビール',
    icon: '🍺',
    description: '装填中の弾を1発排出する',
  },
  magnifier: {
    label: '虫眼鏡',
    icon: '🔍',
    description: '次の弾の種類を確認する',
  },
  saw: {
    label: 'ノコギリ',
    icon: '🪚',
    description: '次の一撃のダメージを2倍にする',
  },
}

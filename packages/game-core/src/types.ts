/** 弾の種類：実弾 or 空砲 */
export type Shell = 'live' | 'blank'

/** コアアイテム5種 */
export type ItemType = 'handcuffs' | 'cigarette' | 'beer' | 'magnifier' | 'saw'

/** ターンの所有者 */
export type Actor = 'player' | 'dealer'

/** 撃つ対象 */
export type Target = 'self' | 'opponent'

/** ゲームのフェーズ */
export type Phase = 'setup' | 'player-turn' | 'dealer-turn' | 'round-over' | 'game-over'

/** 対戦者の状態（プレイヤー／ディーラー共通） */
export interface Combatant {
  hp: number
  maxHp: number
  items: ItemType[]
  /** 手錠で次のターンがスキップされる */
  cuffed: boolean
}

/** ゲーム全体の状態。純粋データ（シリアライズ可能）。 */
export interface GameState {
  phase: Phase
  /** 現在のラウンド（1始まり） */
  round: number
  /** プレイヤーのラウンド勝利数 */
  playerWins: number
  /** ディーラーのラウンド勝利数 */
  dealerWins: number
  /** 装填済みの弾列。先頭(index 0)が次に発射される。 */
  chamber: Shell[]
  /** このラウンドの初期 live/blank 本数（HUD表示用） */
  loadInfo: { live: number; blank: number }
  /** 虫眼鏡で判明している現在の弾（先頭）。未判明なら null。 */
  knownNextShell: Shell | null
  /** ノコギリ効果：次の一撃のダメージが2倍 */
  sawActive: boolean
  player: Combatant
  dealer: Combatant
  /** 直近のアクション説明（ログ表示用） */
  log: string[]
  /** 勝者（game-over時のみ） */
  winner: Actor | null
}

/** 弾を装填するための乱数・構成パラメータ */
export interface RoundConfig {
  /** このラウンドの最大HP */
  maxHp: number
  /** 配布アイテム数（各対戦者） */
  itemCount: number
}

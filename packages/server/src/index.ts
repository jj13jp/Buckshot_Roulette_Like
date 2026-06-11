/**
 * 将来のマルチプレイヤー対応サーバー（現状はスタブ）。
 *
 * 設計意図:
 *   game-core はブラウザにもNodeにも依存しない純粋ロジックなので、
 *   このサーバーが game-core をそのまま import して権威的な状態(authoritative state)を
 *   管理する。クライアント(packages/web)は WebSocket で「インテント」
 *   (shoot / useItem) を送り、サーバーが game-core で状態遷移して
 *   全クライアントに新しい GameState をブロードキャストする。
 *
 * 移行ステップ（Phase 1 → Phase 2）:
 *   1. ws サーバーを立て、2人のプレイヤーをマッチングする
 *   2. 各 GameState を game-core の createGame で生成
 *   3. クライアントの playerShoot / playerUseItem を WS メッセージに変換
 *   4. サーバー側で shoot() / useItem() を実行し、結果を送り返す
 *   5. ディーラーAI(dealer-ai)は PvP では不要、PvE モードでのみ stepDealer を使う
 */
import { createGame, type GameState } from '@bsr/game-core'

/** インテント（クライアント → サーバー）の型（将来の実装用） */
export type ClientIntent =
  | { type: 'shoot'; target: 'self' | 'opponent' }
  | { type: 'use-item'; item: string }

/** マッチの権威的状態（将来の実装用） */
export interface Match {
  id: string
  state: GameState
  players: [string, string]
}

/** プレースホルダ：新しいマッチを作る。 */
export function createMatch(id: string, players: [string, string]): Match {
  return { id, state: createGame(), players }
}

// 実際の WebSocket サーバーは未実装。
console.log('[@bsr/server] stub — multiplayer not implemented yet')

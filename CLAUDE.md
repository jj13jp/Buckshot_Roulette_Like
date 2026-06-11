# CLAUDE.md

このリポジトリで作業する際のガイド。

## 表記ルール

- ドキュメント・コメント・ログ文字列は**日本語**で書く
- アスキーアートは使わない。図が必要なら **mermaid** を使う
- スクリーンショットは `.screenshot/` フォルダへ保存する

## プロジェクト概要

Buckshot Roulette ライクなブラウザゲーム。プレイヤー vs AI ディーラーのシングルプレイヤー（将来マルチプレイヤー化を見据えた設計）。

## コマンド

すべてリポジトリルートから実行する（pnpm モノレポ）。

| コマンド | 内容 |
|---|---|
| `pnpm dev` | 開発サーバー起動（web） |
| `pnpm build` | game-core → web の順にビルド |
| `pnpm test` | game-core のユニットテスト（Vitest） |
| `pnpm check` / `pnpm check:fix` | Biome による lint・format チェック / 自動修正 |

## 構成

```mermaid
graph LR
    web["@bsr/web<br>React SPA（3D + HUD）"] --> core["@bsr/game-core<br>純粋TS ゲームロジック"]
    server["@bsr/server<br>スタブ（将来のWSサーバー）"] -.将来.-> core
```

| パッケージ | 役割 |
|---|---|
| `packages/game-core` | ゲームエンジン・ディーラーAI・アイテム効果。React にも Node にも依存しない純粋 TypeScript。テストはここにのみ存在する |
| `packages/web` | Vite + React 18 + TypeScript。3D シーンは React Three Fiber、HUD は Tailwind v3 + Framer Motion、状態管理は Zustand |
| `packages/server` | スタブのみ。Phase 2（マルチプレイヤー）用 |

### web の内部構造

- `src/scene/` — 3D シーン（Canvas・テーブル・ショットガン・ディーラー・ライティング・ポストエフェクト）
- `src/hud/` — HTML オーバーレイ（HP・アイテムバー・ログ・各種演出バナー）
- `src/stores/gameStore.ts` — Zustand ストア。game-core を直接呼ぶ薄いラッパー
- `src/lib/` — 音声・アイテムメタ情報などのユーティリティ

## アーキテクチャ上の決まりごと

### game-core は純粋に保つ

game-core に React・DOM・Node 固有の依存を持ち込まない。乱数は `Rng` 型（`rng.ts`）を引数で受け取る設計になっており、テスト時に固定できる。状態遷移関数（`shoot` / `useItem` / `stepDealer`）は新しい `GameState` を返す（`cloneState` でコピーしてから変更）。

### 演出はイベント駆動

ストアは `shotEvent` / `itemEvent` / `roundEvent` という「ID カウンター付きイベント」を持つ。UI 側は `useEffect` でイベント ID の変化を検知して演出を発火する。新しい演出を追加する場合もこのパターンに従う。

### レイヤー構造（z-index）

| z | 内容 |
|---|---|
| `z-0` | 3D Canvas（`pointer-events-none`、操作は HUD が受ける） |
| `z-10` | HUD（HP・アイテム・ログ・操作ボタン） |
| `z-40` | RoundBanner（表示中は下位へのクリックをブロックする。`pointer-events-none` を付けないこと） |
| `z-50` | ResultOverlay |

### ゲームルール（現仕様）

- 全 3 ラウンド。ラウンドが進むと最大 HP（2/4/6）と配布アイテム数（2/3/4）が増える
- **一発退場制**：ディーラーに 1 ラウンドでも負けたら即ゲームオーバー。プレイヤーは 3 ラウンド全勝でのみ勝利
- アイテム所持上限は 8（`MAX_ITEMS`、engine.ts）
- 自分に空砲を撃った場合のみターン継続

### マルチプレイヤー化の道筋（Phase 2）

ストアのアクションを「game-core 直接呼び出し」から「WebSocket 送信 → サーバーからの新 state で置換」に差し替えるだけで移行できるよう、アクションは薄いラッパーに保つ。game-core の変更は不要な設計。

## テスト方針

- game-core のロジックには Vitest でユニットテストを書く（`*.test.ts` を同ディレクトリに置く）
- web（UI）はテストなし。実際のゲームプレイで確認する
- engine.ts のルール変更時は `engine.test.ts` / `integration.test.ts` の期待値も更新すること

# Buckshot Roulette Like

ショットガンを使った心理戦ゲーム（Buckshot Roulette ライク）。
プレイヤー vs AIディーラーのシングルプレイヤー。将来のマルチプレイヤー化を見据えた
モノレポ構成。

## 技術スタック

| 用途 | 採用 |
|------|------|
| パッケージ管理 | pnpm workspaces（モノレポ） |
| ビルド | Vite 5 |
| UI | React 18 + TypeScript |
| 状態管理 | Zustand 5 |
| 3D | React Three Fiber + drei + postprocessing（Three.js） |
| HUD/スタイル | Tailwind CSS v3 + shadcn/ui 流儀のコンポーネント |
| アニメーション | @react-spring/three（3D）/ Framer Motion（HUD） |
| テスト | Vitest |

> 補足: 当初プランは React 19 / Tailwind v4 でしたが、3Dエコシステム
> (R3F v8 系 + drei + postprocessing) の互換実績を優先し、安定版の
> **React 18 + Tailwind v3** を採用しました。

## モノレポ構成

```
packages/
├── game-core/   純粋TypeScript。ゲームロジック（React/Node非依存）
│   ├── engine.ts      ゲームループ・状態遷移
│   ├── dealer-ai.ts   ディーラーAIの行動決定
│   ├── items.ts       アイテム効果
│   ├── shells.ts      弾の装填
│   └── *.test.ts      Vitest（31 tests）
├── web/         React SPA（3Dシーン + HUDオーバーレイ）
│   ├── scene/         R3F: Canvas / Lighting / Table / Shotgun / Dealer / Effects / Loader
│   ├── hud/           HTML HUD: HP / アイテム / 残弾 / ログ / 結果
│   └── stores/        Zustand store
└── server/      将来のマルチプレイヤー用スタブ（game-core を共有）
```

## ゲームルール

- 全3ラウンド制（2ラウンド先取で勝利）
- 各ラウンドでショットガンに実弾/空砲をランダム装填
- 自分のターンにアイテムを使い、自分かディーラーに発砲する
- **自分に空砲**を撃つとターン継続。**実弾**や**相手への発砲**でターン交代
- コアアイテム5種: 手錠 / タバコ / ビール / 虫眼鏡 / ノコギリ

## 開発

```bash
pnpm install        # 依存インストール
pnpm dev            # web 開発サーバー（http://localhost:5173）
pnpm test           # game-core のユニットテスト
pnpm build          # プロダクションビルド
```

## マルチプレイヤー化の道筋

`game-core` はブラウザにもNodeにも依存しない純粋ロジックなので、
`packages/server` がそのまま import して権威的状態を管理できる。
クライアントは Zustand store のアクションを「ローカル実行」から
「WebSocket送信」に差し替えるだけで PvP へ移行可能。

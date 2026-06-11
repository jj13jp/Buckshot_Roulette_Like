import { Html, useProgress } from '@react-three/drei'

/**
 * 3Dアセット読み込み中のローディング表示。
 * drei の useProgress で実際の進捗を取得し、シンプルなスピナー＋％を出す。
 * Canvas内の Suspense fallback として使う。
 */
export function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div className="no-select flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-ash-border border-t-blood-bright" />
        <div className="font-mono text-xs uppercase tracking-[0.3em] text-ash-text">
          Loading {progress.toFixed(0)}%
        </div>
      </div>
    </Html>
  )
}

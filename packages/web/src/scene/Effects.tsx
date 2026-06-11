import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'

/**
 * ポストプロセス：緊張感を生む映像処理。
 * - Bloom: 電球・ディーラーの目・マズルフラッシュを滲ませる
 * - Vignette: 四隅を落として視線を中央へ集める
 * - Noise: フィルムグレインで不穏な質感
 */
export function Effects() {
  return (
    <EffectComposer>
      <Bloom intensity={0.9} luminanceThreshold={0.35} luminanceSmoothing={0.5} mipmapBlur />
      <Vignette eskil={false} offset={0.38} darkness={0.72} />
      <Noise blendFunction={BlendFunction.OVERLAY} opacity={0.15} />
    </EffectComposer>
  )
}

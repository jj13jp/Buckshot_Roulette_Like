import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { PointLight } from 'three'

/**
 * 吊り下げた裸電球を模した1点光源。
 * わずかにちらつかせて不穏な雰囲気を作る。
 */
export function Lighting() {
  const bulb = useRef<PointLight>(null)

  useFrame(({ clock }) => {
    if (!bulb.current) return
    const t = clock.elapsedTime
    // 低周波のゆらぎ + たまの瞬き
    const flicker =
      0.9 + Math.sin(t * 2.3) * 0.04 + Math.sin(t * 13.7) * 0.03 + (Math.random() < 0.02 ? -0.3 : 0)
    bulb.current.intensity = 18 * flicker
  })

  return (
    <>
      {/* 環境光はごくわずか（闇を残す） */}
      <ambientLight intensity={0.08} color="#3a2020" />

      {/* メインの吊り電球 */}
      <pointLight
        ref={bulb}
        position={[0, 3.4, 0.3]}
        intensity={24}
        distance={16}
        decay={1.8}
        color="#ffd9a0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* 電球の発光体（見える光源） */}
      <mesh position={[0, 3.4, 0.3]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial emissive="#ffd9a0" emissiveIntensity={3} color="#000000" />
      </mesh>

      {/* 奥からの赤いリムライト（ディーラー側の不穏さ） */}
      <pointLight position={[0, 1.5, -3.5]} intensity={3} distance={8} decay={2} color="#dc2626" />
    </>
  )
}

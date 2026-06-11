import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group, Mesh, MeshStandardMaterial } from 'three'
import { useGameStore } from '@/stores/gameStore'

/**
 * テーブルの奥に座るディーラー。
 * ほぼ闇に沈んだシルエットで、赤く光る両目だけが見える。
 * ディーラーのターンでは目の輝きが強まり、わずかに揺れる。
 */
export function Dealer() {
  const phase = useGameStore((s) => s.game.phase)
  const eyesL = useRef<Mesh>(null)
  const eyesR = useRef<Mesh>(null)
  const body = useRef<Group>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const active = phase === 'dealer-turn'
    const glow = active ? 2.5 + Math.sin(t * 6) * 0.8 : 1.0 + Math.sin(t * 1.5) * 0.2
    if (eyesL.current) {
      ;(eyesL.current.material as MeshStandardMaterial).emissiveIntensity = glow
    }
    if (eyesR.current) {
      ;(eyesR.current.material as MeshStandardMaterial).emissiveIntensity = glow
    }
    // ターン中はわずかに前後に揺れる（呼吸/威圧）
    if (body.current) {
      body.current.position.z = -2.4 + (active ? Math.sin(t * 2) * 0.04 : 0)
    }
  })

  return (
    <group ref={body} position={[0, 0, -2.4]} scale={0.82}>
      {/* 胴体 */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <capsuleGeometry args={[0.55, 0.8, 8, 16]} />
        <meshStandardMaterial color="#0c0c0e" roughness={0.95} metalness={0.0} />
      </mesh>

      {/* 肩 */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[1.5, 0.4, 0.5]} />
        <meshStandardMaterial color="#0a0a0c" roughness={0.95} />
      </mesh>

      {/* 頭 */}
      <mesh position={[0, 1.75, 0]} castShadow>
        <sphereGeometry args={[0.36, 24, 24]} />
        <meshStandardMaterial color="#08080a" roughness={1} />
      </mesh>

      {/* 左目 */}
      <mesh ref={eyesL} position={[-0.14, 1.78, 0.32]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#000" emissive="#ff1a1a" emissiveIntensity={1} />
      </mesh>

      {/* 右目 */}
      <mesh ref={eyesR} position={[0.14, 1.78, 0.32]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#000" emissive="#ff1a1a" emissiveIntensity={1} />
      </mesh>
    </group>
  )
}

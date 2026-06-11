import { animated, useSpring } from '@react-spring/three'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import type { PointLight } from 'three'
import { useGameStore } from '@/stores/gameStore'

/**
 * テーブル中央に横たわるショットガン（銃身は左右=x方向、銃口は +x 側）。
 * ターンに応じて銃口の向きを変える：
 *   - プレイヤーのターン → 銃口を奥(ディーラー側)へ
 *   - ディーラーのターン → 銃口を手前(プレイヤー側)へ
 * 発砲イベント(shotEvent)を検知してリコイルし、銃口に閃光を走らせる。
 */
export function Shotgun() {
  const shotEvent = useGameStore((s) => s.shotEvent)
  const phase = useGameStore((s) => s.game.phase)
  const muzzle = useRef<PointLight>(null)
  const [flash, setFlash] = useState(0)

  // 銃口の向き（y軸回転）。+x を基準に、π/2 で奥(-z)、-π/2 で手前(+z)。
  const aimY = phase === 'player-turn' ? Math.PI / 2 : phase === 'dealer-turn' ? -Math.PI / 2 : 0
  const aim = useSpring({ rotY: aimY, config: { tension: 80, damping: 18 } })

  // リコイル：発砲ごとに銃を一瞬持ち上げて沈める
  const { kick } = useSpring({
    kick: 0,
    config: { tension: 300, damping: 16 },
  })

  useEffect(() => {
    if (!shotEvent) return
    kick.start({ from: 1, to: 0 })
    setFlash(shotEvent.result === 'live' ? 1 : 0.3)
  }, [shotEvent, kick])

  useFrame((_, delta) => {
    if (flash > 0) setFlash((f) => Math.max(0, f - delta * 6))
    if (muzzle.current) muzzle.current.intensity = flash * 14
  })

  return (
    <animated.group
      position-x={1}
      position-z={0.2}
      position-y={kick.to((k) => 0.36 + k * 0.18)}
      rotation-y={aim.rotY}
      rotation-z={kick.to((k) => k * 0.12)}
    >
      {/* 銃身（x方向に水平） */}
      <mesh castShadow position={[0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.055, 1.4, 20]} />
        <meshStandardMaterial color="#3a3a40" roughness={0.45} metalness={0.7} />
      </mesh>

      {/* 銃口 */}
      <mesh position={[1.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.058, 0.058, 0.06, 20]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.5} metalness={0.7} />
      </mesh>

      {/* フォアグリップ（ポンプ） */}
      <mesh castShadow position={[0.45, -0.08, 0]}>
        <boxGeometry args={[0.45, 0.1, 0.13]} />
        <meshStandardMaterial color="#2b1d12" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* レシーバー */}
      <mesh castShadow position={[-0.3, 0, 0]}>
        <boxGeometry args={[0.5, 0.17, 0.13]} />
        <meshStandardMaterial color="#33333a" roughness={0.45} metalness={0.65} />
      </mesh>

      {/* ストック */}
      <mesh castShadow position={[-0.82, -0.05, 0]} rotation={[0, 0, 0.16]}>
        <boxGeometry args={[0.62, 0.13, 0.11]} />
        <meshStandardMaterial color="#3a2616" roughness={0.75} metalness={0.05} />
      </mesh>

      {/* トリガーガード */}
      <mesh position={[-0.18, -0.13, 0]}>
        <torusGeometry args={[0.07, 0.012, 8, 16]} />
        <meshStandardMaterial color="#1a1a1d" roughness={0.5} metalness={0.8} />
      </mesh>

      {/* マズルフラッシュ光源 */}
      <pointLight
        ref={muzzle}
        position={[1.35, 0.05, 0]}
        intensity={0}
        distance={5}
        decay={2}
        color="#ffaa33"
      />

      {/* フラッシュ発光体 */}
      {flash > 0.4 && (
        <mesh position={[1.35, 0, 0]}>
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial
            emissive="#ffcc55"
            emissiveIntensity={flash * 5}
            color="#000"
            transparent
            opacity={flash}
          />
        </mesh>
      )}
    </animated.group>
  )
}

import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { CameraShake } from './CameraShake'
import { CAMERA_BASE, CAMERA_LOOK } from './cameraConfig'
import { Dealer } from './Dealer'
import { Effects } from './Effects'
import { Lighting } from './Lighting'
import { Loader } from './Loader'
import { Shotgun } from './Shotgun'
import { Table } from './Table'

/**
 * ゲームの3D背景シーン。HUDの下に全画面で敷かれる。
 * カメラはプレイヤー視点でテーブルを見下ろす。
 */
export function GameCanvas() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: CAMERA_BASE.toArray(), fov: 42 }}
      onCreated={({ camera }) => camera.lookAt(CAMERA_LOOK)}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 7, 16]} />

      <Suspense fallback={<Loader />}>
        <Lighting />
        <Table />
        <Shotgun />
        <Dealer />
        <CameraShake />
        <Effects />
      </Suspense>
    </Canvas>
  )
}

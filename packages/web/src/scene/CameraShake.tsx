import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { CAMERA_BASE, CAMERA_LOOK } from './cameraConfig'

/**
 * 実弾命中時にカメラを揺らす（trauma ベースの減衰シェイク）。
 * 自分の被弾は強く、ディーラーの被弾は軽く揺れる。
 */
export function CameraShake() {
  const shotEvent = useGameStore((s) => s.shotEvent)
  const trauma = useRef(0)

  useEffect(() => {
    if (shotEvent?.result === 'live') {
      trauma.current = shotEvent.victim === 'player' ? 1.0 : 0.55
    }
  }, [shotEvent])

  useFrame(({ camera }, delta) => {
    if (trauma.current <= 0) return
    const t = trauma.current
    const amt = t * t * 0.3
    camera.position.set(
      CAMERA_BASE.x + (Math.random() * 2 - 1) * amt,
      CAMERA_BASE.y + (Math.random() * 2 - 1) * amt,
      CAMERA_BASE.z + (Math.random() * 2 - 1) * amt * 0.5,
    )
    camera.lookAt(CAMERA_LOOK)
    trauma.current = Math.max(0, t - delta * 2.2)
    if (trauma.current === 0) {
      camera.position.copy(CAMERA_BASE)
      camera.lookAt(CAMERA_LOOK)
    }
  })

  return null
}

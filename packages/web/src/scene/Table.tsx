/**
 * 二人が向かい合う暗い木製テーブル。
 * 中央にショットガンが置かれる。
 */
export function Table() {
  return (
    <group>
      {/* 天板 */}
      <mesh position={[0, 0, 0]} receiveShadow castShadow>
        <boxGeometry args={[5, 0.2, 3]} />
        <meshStandardMaterial color="#3d2c20" roughness={0.8} metalness={0.05} />
      </mesh>

      {/* 天板のふち（やや明るく縁取り） */}
      <mesh position={[0, 0.11, 0]} receiveShadow>
        <boxGeometry args={[5.05, 0.02, 3.05]} />
        <meshStandardMaterial color="#3a2a1f" roughness={0.7} />
      </mesh>

      {/* 床（光が届かず闇に落ちる） */}
      <mesh position={[0, -2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#0a0807" roughness={1} />
      </mesh>
    </group>
  )
}

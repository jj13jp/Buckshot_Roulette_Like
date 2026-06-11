/** 注入可能な乱数源。0以上1未満を返す（Math.random互換）。 */
export type Rng = () => number

/**
 * 決定論的な乱数源を生成する（mulberry32）。
 * テストで再現性を持たせるために使用する。
 */
export function createRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** [min, max] の整数を返す（両端含む）。 */
export function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1))
}

/** 配列をFisher-Yatesでシャッフルした新しい配列を返す。 */
export function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const result = arr.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = result[i]!
    result[i] = result[j]!
    result[j] = tmp
  }
  return result
}

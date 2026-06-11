import { type Rng, randInt, shuffle } from './rng'
import type { Shell } from './types'

export interface ChamberLoad {
  chamber: Shell[]
  live: number
  blank: number
}

/**
 * ショットガンの弾を装填する。
 * live 1〜4本・blank 1〜4本をランダムに決め、シャッフルした弾列を返す。
 */
export function generateChamber(rng: Rng): ChamberLoad {
  const live = randInt(rng, 1, 4)
  const blank = randInt(rng, 1, 4)
  const shells: Shell[] = [...Array<Shell>(live).fill('live'), ...Array<Shell>(blank).fill('blank')]
  return { chamber: shuffle(rng, shells), live, blank }
}

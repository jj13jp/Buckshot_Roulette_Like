import { describe, expect, it } from 'vitest'
import { createRng } from './rng'
import { generateChamber } from './shells'

describe('generateChamber', () => {
  it('live と blank を各1〜4本生成する', () => {
    for (let seed = 0; seed < 50; seed++) {
      const { chamber, live, blank } = generateChamber(createRng(seed))
      expect(live).toBeGreaterThanOrEqual(1)
      expect(live).toBeLessThanOrEqual(4)
      expect(blank).toBeGreaterThanOrEqual(1)
      expect(blank).toBeLessThanOrEqual(4)
      expect(chamber.length).toBe(live + blank)
    }
  })

  it('chamber に含まれる live/blank の数が宣言値と一致する', () => {
    const { chamber, live, blank } = generateChamber(createRng(42))
    expect(chamber.filter((s) => s === 'live').length).toBe(live)
    expect(chamber.filter((s) => s === 'blank').length).toBe(blank)
  })

  it('同じシードなら同じ装填になる（決定論的）', () => {
    const a = generateChamber(createRng(7))
    const b = generateChamber(createRng(7))
    expect(a.chamber).toEqual(b.chamber)
  })
})

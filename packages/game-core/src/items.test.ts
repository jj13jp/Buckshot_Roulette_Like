import { describe, expect, it } from 'vitest'
import { applyItem } from './items'
import type { GameState } from './types'

function baseState(): GameState {
  return {
    phase: 'player-turn',
    round: 1,
    playerWins: 0,
    dealerWins: 0,
    chamber: ['live', 'blank', 'live'],
    loadInfo: { live: 2, blank: 1 },
    knownNextShell: null,
    sawActive: false,
    player: { hp: 2, maxHp: 4, items: [], cuffed: false },
    dealer: { hp: 4, maxHp: 4, items: [], cuffed: false },
    log: [],
    winner: null,
  }
}

describe('applyItem - cigarette', () => {
  it('HPを1回復する', () => {
    const s = baseState()
    const next = applyItem(s, 'player', 'cigarette')
    expect(next.player.hp).toBe(3)
  })

  it('maxHpを超えて回復しない', () => {
    const s = baseState()
    s.player.hp = 4
    const next = applyItem(s, 'player', 'cigarette')
    expect(next.player.hp).toBe(4)
  })
})

describe('applyItem - magnifier', () => {
  it('現在の弾(先頭)を判明させる', () => {
    const s = baseState()
    const next = applyItem(s, 'player', 'magnifier')
    expect(next.knownNextShell).toBe('live')
  })
})

describe('applyItem - beer', () => {
  it('先頭の弾を排出してchamberを1つ減らす', () => {
    const s = baseState()
    const next = applyItem(s, 'player', 'beer')
    expect(next.chamber).toEqual(['blank', 'live'])
  })

  it('排出後はknownNextShellがリセットされる', () => {
    const s = baseState()
    s.knownNextShell = 'live'
    const next = applyItem(s, 'player', 'beer')
    expect(next.knownNextShell).toBeNull()
  })
})

describe('applyItem - saw', () => {
  it('sawActiveをtrueにする', () => {
    const s = baseState()
    const next = applyItem(s, 'player', 'saw')
    expect(next.sawActive).toBe(true)
  })
})

describe('applyItem - handcuffs', () => {
  it('プレイヤーが使うと相手(dealer)をcuffする', () => {
    const s = baseState()
    const next = applyItem(s, 'player', 'handcuffs')
    expect(next.dealer.cuffed).toBe(true)
  })

  it('dealerが使うとplayerをcuffする', () => {
    const s = baseState()
    const next = applyItem(s, 'dealer', 'handcuffs')
    expect(next.player.cuffed).toBe(true)
  })
})

describe('applyItem - 不変性', () => {
  it('元のstateを変更しない', () => {
    const s = baseState()
    applyItem(s, 'player', 'cigarette')
    expect(s.player.hp).toBe(2)
  })
})

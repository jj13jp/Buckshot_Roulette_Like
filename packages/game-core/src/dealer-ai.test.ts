import { describe, expect, it } from 'vitest'
import { decideDealerAction } from './dealer-ai'
import { createRng } from './rng'
import type { GameState } from './types'

function dealerState(overrides: Partial<GameState>): GameState {
  return {
    phase: 'dealer-turn',
    round: 1,
    playerWins: 0,
    dealerWins: 0,
    chamber: ['live', 'blank'],
    loadInfo: { live: 1, blank: 1 },
    knownNextShell: null,
    sawActive: false,
    player: { hp: 3, maxHp: 4, items: [], cuffed: false },
    dealer: { hp: 3, maxHp: 4, items: [], cuffed: false },
    log: [],
    winner: null,
    ...overrides,
  }
}

describe('decideDealerAction', () => {
  it('現在の弾が実弾と判明していればプレイヤーを撃つ', () => {
    const s = dealerState({ knownNextShell: 'live' })
    const action = decideDealerAction(s, createRng(1))
    expect(action).toEqual({ kind: 'shoot', target: 'opponent' })
  })

  it('現在の弾が空砲と判明していれば自分を撃つ（ターン継続狙い）', () => {
    const s = dealerState({ knownNextShell: 'blank' })
    const action = decideDealerAction(s, createRng(1))
    expect(action).toEqual({ kind: 'shoot', target: 'self' })
  })

  it('弾が不明で虫眼鏡を持っていれば虫眼鏡を使う', () => {
    const s = dealerState({
      knownNextShell: null,
      dealer: { hp: 3, maxHp: 4, items: ['magnifier'], cuffed: false },
    })
    const action = decideDealerAction(s, createRng(1))
    expect(action).toEqual({ kind: 'item', item: 'magnifier' })
  })

  it('HPが1でタバコを持っていれば優先して使う', () => {
    const s = dealerState({
      dealer: { hp: 1, maxHp: 4, items: ['cigarette'], cuffed: false },
    })
    const action = decideDealerAction(s, createRng(1))
    expect(action).toEqual({ kind: 'item', item: 'cigarette' })
  })

  it('何も情報がなければ必ず撃つアクションを返す', () => {
    const s = dealerState({
      knownNextShell: null,
      dealer: { hp: 3, maxHp: 4, items: [], cuffed: false },
    })
    const action = decideDealerAction(s, createRng(5))
    expect(action.kind).toBe('shoot')
  })
})

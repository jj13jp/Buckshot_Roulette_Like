import { describe, expect, it } from 'vitest'
import { createGame, shoot, useItem } from './engine'
import { createRng } from './rng'
import type { GameState } from './types'

function stateWith(overrides: Partial<GameState>): GameState {
  return {
    phase: 'player-turn',
    round: 1,
    playerWins: 0,
    dealerWins: 0,
    chamber: ['live', 'blank', 'live', 'blank'],
    loadInfo: { live: 2, blank: 2 },
    knownNextShell: null,
    sawActive: false,
    player: { hp: 4, maxHp: 4, items: [], cuffed: false },
    dealer: { hp: 4, maxHp: 4, items: [], cuffed: false },
    log: [],
    winner: null,
    ...overrides,
  }
}

describe('createGame', () => {
  it('ラウンド1のplayer-turnで始まる', () => {
    const g = createGame(createRng(1))
    expect(g.round).toBe(1)
    expect(g.phase).toBe('player-turn')
    expect(g.chamber.length).toBeGreaterThan(0)
  })
})

describe('shoot - ダメージ', () => {
  it('相手に実弾を撃つとHPが1減りターンが移る', () => {
    const s = stateWith({ chamber: ['live', 'blank'] })
    const next = shoot(s, 'player', 'opponent')
    expect(next.dealer.hp).toBe(3)
    expect(next.phase).toBe('dealer-turn')
  })

  it('自分に空砲を撃つとダメージなしでターン継続', () => {
    const s = stateWith({ chamber: ['blank', 'live'] })
    const next = shoot(s, 'player', 'self')
    expect(next.player.hp).toBe(4)
    expect(next.phase).toBe('player-turn')
  })

  it('自分に実弾を撃つとHPが減りターンが移る', () => {
    const s = stateWith({ chamber: ['live', 'blank'] })
    const next = shoot(s, 'player', 'self')
    expect(next.player.hp).toBe(3)
    expect(next.phase).toBe('dealer-turn')
  })

  it('ノコギリ有効時は実弾ダメージが2倍', () => {
    const s = stateWith({ chamber: ['live', 'blank'], sawActive: true })
    const next = shoot(s, 'player', 'opponent')
    expect(next.dealer.hp).toBe(2)
    expect(next.sawActive).toBe(false)
  })

  it('発射した弾はchamberから消費される', () => {
    const s = stateWith({ chamber: ['live', 'blank', 'live'] })
    const next = shoot(s, 'player', 'opponent')
    expect(next.chamber).toEqual(['blank', 'live'])
  })
})

describe('shoot - 手錠スキップ', () => {
  it('相手がcuffedならターンが移らず自分が続行し、cuffが解ける', () => {
    const s = stateWith({
      chamber: ['live', 'blank'],
      dealer: { hp: 4, maxHp: 4, items: [], cuffed: true },
    })
    const next = shoot(s, 'player', 'opponent')
    expect(next.phase).toBe('player-turn')
    expect(next.dealer.cuffed).toBe(false)
  })
})

describe('shoot - ラウンド/ゲーム決着', () => {
  it('相手HPが0になるとラウンド勝利数が増える', () => {
    const s = stateWith({
      chamber: ['live', 'blank'],
      dealer: { hp: 1, maxHp: 4, items: [], cuffed: false },
    })
    const next = shoot(s, 'player', 'opponent')
    expect(next.playerWins).toBe(1)
  })

  it('2ラウンド先取でgame-over・winner=player', () => {
    const s = stateWith({
      round: 3,
      playerWins: 1,
      chamber: ['live', 'blank'],
      dealer: { hp: 1, maxHp: 4, items: [], cuffed: false },
    })
    const next = shoot(s, 'player', 'opponent')
    expect(next.phase).toBe('game-over')
    expect(next.winner).toBe('player')
  })
})

describe('shoot - 空のchamberで自動リロード', () => {
  it('最後の弾を撃つと次ラウンドに進むか再装填される', () => {
    const s = stateWith({ chamber: ['blank'] })
    const next = shoot(s, 'player', 'self', createRng(3))
    // 空砲を自分に撃った→ターン継続だがchamberが空→再装填される
    expect(next.chamber.length).toBeGreaterThan(0)
  })
})

describe('useItem', () => {
  it('手札のアイテムを使うと手札から消える', () => {
    const s = stateWith({
      player: { hp: 2, maxHp: 4, items: ['cigarette'], cuffed: false },
    })
    const next = useItem(s, 'player', 'cigarette')
    expect(next.player.items).toEqual([])
    expect(next.player.hp).toBe(3)
  })

  it('手札にないアイテムは使えず state が変わらない', () => {
    const s = stateWith({
      player: { hp: 2, maxHp: 4, items: [], cuffed: false },
    })
    const next = useItem(s, 'player', 'saw')
    expect(next).toBe(s)
  })
})

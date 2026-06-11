import { describe, expect, it } from 'vitest'
import { createGame, playDealerTurn, shoot } from './engine'
import { createRng } from './rng'

describe('フルゲーム進行', () => {
  it('ランダムに撃ち合っても必ずgame-overに到達し勝者が決まる', () => {
    for (let seed = 0; seed < 30; seed++) {
      const rng = createRng(seed)
      let state = createGame(rng)
      let guard = 0

      while (state.phase !== 'game-over' && guard < 2000) {
        if (state.phase === 'player-turn') {
          // プレイヤーはランダムに撃つ
          const target = rng() < 0.5 ? 'self' : 'opponent'
          state = shoot(state, 'player', target, rng)
        } else if (state.phase === 'dealer-turn') {
          state = playDealerTurn(state, rng)
        }
        guard++
      }

      expect(state.phase).toBe('game-over')
      expect(state.winner === 'player' || state.winner === 'dealer').toBe(true)
      expect(state.playerWins + state.dealerWins).toBeLessThanOrEqual(4)
    }
  })

  it('HPやchamberが不正値にならない', () => {
    const rng = createRng(99)
    let state = createGame(rng)
    let guard = 0
    while (state.phase !== 'game-over' && guard < 2000) {
      expect(state.player.hp).toBeGreaterThanOrEqual(0)
      expect(state.dealer.hp).toBeGreaterThanOrEqual(0)
      expect(state.chamber.length).toBeGreaterThanOrEqual(0)
      if (state.phase === 'player-turn') {
        state = shoot(state, 'player', 'opponent', rng)
      } else {
        state = playDealerTurn(state, rng)
      }
      guard++
    }
    expect(guard).toBeLessThan(2000)
  })
})

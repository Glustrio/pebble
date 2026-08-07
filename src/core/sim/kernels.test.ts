import { describe, it, expect } from 'vitest'
import { montyHall, birthdayMatch, gamblersRuin, KERNELS } from './kernels'
import { makeRng } from '../rng/rng'

describe('montyHall', () => {
  it('switching wins about 2/3 of the time', () => {
    const rng = makeRng(42)
    let wins = 0
    const n = 20000
    for (let i = 0; i < n; i++) if (montyHall(rng, true)) wins++
    expect(wins / n).toBeGreaterThan(0.64)
    expect(wins / n).toBeLessThan(0.69)
  })

  it('staying wins about 1/3 of the time', () => {
    const rng = makeRng(7)
    let wins = 0
    const n = 20000
    for (let i = 0; i < n; i++) if (montyHall(rng, false)) wins++
    expect(wins / n).toBeGreaterThan(0.31)
    expect(wins / n).toBeLessThan(0.36)
  })

  it('is reproducible for a fixed seed', () => {
    const a = makeRng(1)
    const b = makeRng(1)
    const runA = Array.from({ length: 100 }, () => montyHall(a, true))
    const runB = Array.from({ length: 100 }, () => montyHall(b, true))
    expect(runA).toEqual(runB)
  })
})

describe('birthdayMatch', () => {
  it('with 23 people, a shared birthday happens ~50.7% of the time', () => {
    const rng = makeRng(99)
    let hits = 0
    const n = 20000
    for (let i = 0; i < n; i++) if (birthdayMatch(rng, 23)) hits++
    expect(hits / n).toBeGreaterThan(0.47)
    expect(hits / n).toBeLessThan(0.54)
  })

  it('with 1 person there is never a match', () => {
    const rng = makeRng(5)
    for (let i = 0; i < 100; i++) expect(birthdayMatch(rng, 1)).toBe(false)
  })

  it('with more people than days a match is certain (pigeonhole)', () => {
    const rng = makeRng(5)
    for (let i = 0; i < 50; i++) expect(birthdayMatch(rng, 366, 365)).toBe(true)
  })
})

describe('gamblersRuin', () => {
  it('with a fair game, ruin probability approximates b/(a+b)', () => {
    // start with 2, opponent has 3 => P(ruin) = 3/5 = 0.6
    const rng = makeRng(11)
    let ruined = 0
    const n = 20000
    for (let i = 0; i < n; i++) if (gamblersRuin(rng, 2, 5, 0.5)) ruined++
    expect(ruined / n).toBeGreaterThan(0.56)
    expect(ruined / n).toBeLessThan(0.64)
  })
})

describe('KERNELS registry', () => {
  it('maps kernel ids to functions used by the worker', () => {
    expect(typeof KERNELS['monty-hall']).toBe('function')
    expect(typeof KERNELS['birthday']).toBe('function')
    expect(typeof KERNELS['gamblers-ruin']).toBe('function')
  })

  it('a registry kernel returns a boolean trial outcome', () => {
    const rng = makeRng(3)
    const out = KERNELS['monty-hall']!(rng, { switch: 1 })
    expect(typeof out).toBe('boolean')
  })
})

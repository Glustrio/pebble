import { describe, it, expect } from 'vitest'
import { montyHall, birthdayMatch, gamblersRuin, couponCollector, sampleMeanWithin, KERNELS } from './kernels'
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

describe('couponCollector', () => {
  it('needs at least n draws to collect n coupons', () => {
    const rng = makeRng(3)
    for (let i = 0; i < 50; i++) expect(couponCollector(rng, 5)).toBeGreaterThanOrEqual(5)
  })

  it('averages about n·H_n draws (n=5 → ~11.4)', () => {
    const rng = makeRng(21)
    let total = 0
    const trials = 5000
    for (let i = 0; i < trials; i++) total += couponCollector(rng, 5)
    const avg = total / trials
    // n*H_n = 5*(1+1/2+1/3+1/4+1/5) = 11.4166...
    expect(avg).toBeGreaterThan(10.5)
    expect(avg).toBeLessThan(12.3)
  })
})

describe('sampleMeanWithin (LLN demo)', () => {
  it('is more likely to be near the mean with a larger sample', () => {
    const rngSmall = makeRng(1)
    const rngBig = makeRng(1)
    const n = 4000
    let small = 0
    let big = 0
    // fair coin mean 0.5; count how often the sample mean lands within 0.05 of 0.5
    for (let i = 0; i < n; i++) if (sampleMeanWithin(rngSmall, 10, 0.05)) small++
    for (let i = 0; i < n; i++) if (sampleMeanWithin(rngBig, 500, 0.05)) big++
    expect(big).toBeGreaterThan(small)
  })
})

describe('KERNELS registry', () => {
  it('maps kernel ids to functions used by the worker', () => {
    expect(typeof KERNELS['monty-hall']).toBe('function')
    expect(typeof KERNELS['birthday']).toBe('function')
    expect(typeof KERNELS['gamblers-ruin']).toBe('function')
    expect(typeof KERNELS['coupon-collector']).toBe('function')
    expect(typeof KERNELS['lln']).toBe('function')
  })

  it('a registry kernel returns a boolean trial outcome', () => {
    const rng = makeRng(3)
    const out = KERNELS['monty-hall']!(rng, { switch: 1 })
    expect(typeof out).toBe('boolean')
  })
})

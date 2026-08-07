import { describe, it, expect } from 'vitest'
import { makeRng } from './rng'

describe('makeRng', () => {
  it('is deterministic: same seed produces the same sequence', () => {
    const a = makeRng(42)
    const b = makeRng(42)
    const seqA = [a.float(), a.float(), a.float()]
    const seqB = [b.float(), b.float(), b.float()]
    expect(seqA).toEqual(seqB)
  })

  it('produces different sequences for different seeds', () => {
    const a = makeRng(1)
    const b = makeRng(2)
    expect(a.float()).not.toEqual(b.float())
  })

  it('float() returns values in [0, 1)', () => {
    const r = makeRng(7)
    for (let i = 0; i < 1000; i++) {
      const x = r.float()
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
    }
  })

  it('int(lo, hi) returns integers inclusive of both bounds', () => {
    const r = makeRng(123)
    let sawLo = false
    let sawHi = false
    for (let i = 0; i < 2000; i++) {
      const x = r.int(3, 6)
      expect(Number.isInteger(x)).toBe(true)
      expect(x).toBeGreaterThanOrEqual(3)
      expect(x).toBeLessThanOrEqual(6)
      if (x === 3) sawLo = true
      if (x === 6) sawHi = true
    }
    expect(sawLo).toBe(true)
    expect(sawHi).toBe(true)
  })

  it('bernoulli(p) respects the probability roughly', () => {
    const r = makeRng(99)
    let hits = 0
    const n = 10000
    for (let i = 0; i < n; i++) if (r.bernoulli(0.3)) hits++
    expect(hits / n).toBeGreaterThan(0.27)
    expect(hits / n).toBeLessThan(0.33)
  })

  it('shuffle is a permutation and is deterministic by seed', () => {
    const base = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
    const s1 = makeRng(5).shuffle(base)
    const s2 = makeRng(5).shuffle(base)
    expect(s1).toEqual(s2)
    expect([...s1].sort((x, y) => x - y)).toEqual(base)
    expect(s1).not.toEqual(base) // vanishingly unlikely to be identity
  })

  it('pick returns an element from the array', () => {
    const r = makeRng(11)
    const arr = ['a', 'b', 'c']
    for (let i = 0; i < 50; i++) {
      expect(arr).toContain(r.pick(arr))
    }
  })
})

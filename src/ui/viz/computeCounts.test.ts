import { describe, it, expect } from 'vitest'
import { computeCounts } from './RepresentationSwitcher'

describe('computeCounts (base-rate scenario)', () => {
  it('partitions the population exactly', () => {
    const c = computeCounts(1000, 0.01, 0.95, 0.9)
    expect(c.truePos + c.falseNeg).toBe(c.diseased)
    expect(c.falsePos + c.trueNeg).toBe(c.healthy)
    expect(c.diseased + c.healthy).toBe(1000)
  })

  it('reproduces the classic low-PPV result for a rare disease', () => {
    // 1% prevalence, 95% sensitivity, 90% specificity:
    // 10 sick (9-10 TP), 990 healthy (~99 FP) => PPV well under 10%.
    const c = computeCounts(1000, 0.01, 0.95, 0.9)
    expect(c.diseased).toBe(10)
    expect(c.truePos).toBe(10) // round(10*0.95)=10
    expect(c.falsePos).toBe(99) // round(990*0.10)=99
    expect(c.ppv).toBeCloseTo(10 / 109, 4)
    expect(c.ppv).toBeLessThan(0.1)
  })

  it('PPV rises toward 1 as prevalence rises', () => {
    const low = computeCounts(1000, 0.01, 0.95, 0.9).ppv
    const high = computeCounts(1000, 0.4, 0.95, 0.9).ppv
    expect(high).toBeGreaterThan(low)
    expect(high).toBeGreaterThan(0.8)
  })

  it('PPV is 0 when nobody tests positive (spec = 1, prevalence = 0)', () => {
    const c = computeCounts(1000, 0, 0.95, 1)
    expect(c.truePos + c.falsePos).toBe(0)
    expect(c.ppv).toBe(0)
  })
})

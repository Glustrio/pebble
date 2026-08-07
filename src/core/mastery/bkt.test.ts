import { describe, it, expect } from 'vitest'
import { initSkill, updateSkill, isMastered, unitMastery, DEFAULT_BKT } from './bkt'

describe('initSkill', () => {
  it('starts at the prior p0', () => {
    const s = initSkill()
    expect(s.pLearned).toBeCloseTo(DEFAULT_BKT.p0, 6)
  })
})

describe('updateSkill', () => {
  it('raises pLearned after a correct answer', () => {
    const s = initSkill()
    const after = updateSkill(s, true)
    expect(after.pLearned).toBeGreaterThan(s.pLearned)
  })

  it('lowers (or does not raise) pLearned after an incorrect answer', () => {
    const s = { ...initSkill(), pLearned: 0.6 }
    const after = updateSkill(s, false)
    expect(after.pLearned).toBeLessThan(0.6)
  })

  it('converges toward mastery with repeated correct answers', () => {
    let s = initSkill()
    for (let i = 0; i < 10; i++) s = updateSkill(s, true)
    expect(s.pLearned).toBeGreaterThan(0.95)
  })

  it('keeps pLearned within [0,1]', () => {
    let s = initSkill()
    for (let i = 0; i < 50; i++) s = updateSkill(s, i % 2 === 0)
    expect(s.pLearned).toBeGreaterThanOrEqual(0)
    expect(s.pLearned).toBeLessThanOrEqual(1)
  })
})

describe('isMastered', () => {
  it('is false at the prior and true past the threshold', () => {
    expect(isMastered(initSkill())).toBe(false)
    expect(isMastered({ ...initSkill(), pLearned: 0.96 })).toBe(true)
  })
})

describe('unitMastery', () => {
  it('is the fraction of concept skills that are mastered', () => {
    const skills = [
      { pLearned: 0.99 },
      { pLearned: 0.98 },
      { pLearned: 0.2 },
      { pLearned: 0.5 },
    ]
    expect(unitMastery(skills)).toBeCloseTo(0.5, 6)
  })

  it('is 0 for an empty unit', () => {
    expect(unitMastery([])).toBe(0)
  })
})

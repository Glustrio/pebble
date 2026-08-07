import { describe, it, expect } from 'vitest'
import { makeTutor, fadingLevel, type HintRung } from './tutor'

describe('makeTutor hint ladder', () => {
  it('starts with no hints revealed', () => {
    const t = makeTutor(5)
    expect(t.revealedCount()).toBe(0)
    expect(t.currentRung()).toBe(0)
  })

  it('reveals rungs 1..4 in order without requiring an attempt', () => {
    const t = makeTutor(5)
    const rungs: HintRung[] = ['restate', 'strategy', 'setup', 'worked-step']
    for (let i = 0; i < rungs.length; i++) {
      expect(t.requestHint()).toEqual({ unlocked: true, rung: rungs[i] })
    }
    expect(t.revealedCount()).toBe(4)
  })

  it('locks the bottom-out (5th) rung until an attempt is made', () => {
    const t = makeTutor(5)
    for (let i = 0; i < 4; i++) t.requestHint()
    expect(t.requestHint()).toEqual({ unlocked: false, reason: 'attempt-required' })
  })

  it('unlocks the bottom-out rung after an attempt is recorded', () => {
    const t = makeTutor(5)
    for (let i = 0; i < 4; i++) t.requestHint()
    t.recordAttempt()
    expect(t.requestHint()).toEqual({ unlocked: true, rung: 'bottom-out' })
  })

  it('does not exceed the total rungs', () => {
    const t = makeTutor(5)
    for (let i = 0; i < 4; i++) t.requestHint()
    t.recordAttempt()
    t.requestHint() // bottom-out
    expect(t.requestHint()).toEqual({ unlocked: false, reason: 'exhausted' })
  })
})

describe('worked-example fading policy', () => {
  it('shows a full worked example at low mastery', () => {
    expect(fadingLevel(0.1)).toBe('full')
  })

  it('moves to completion problems at moderate mastery', () => {
    expect(fadingLevel(0.55)).toBe('completion')
  })

  it('backward-fades at higher mastery', () => {
    expect(fadingLevel(0.8)).toBe('faded')
  })

  it('has the learner solve alone once mastered', () => {
    expect(fadingLevel(0.97)).toBe('solve-alone')
  })

  it('is monotonic: higher mastery never means more scaffolding', () => {
    const order = ['full', 'completion', 'faded', 'solve-alone']
    let last = -1
    for (let m = 0; m <= 1.0001; m += 0.05) {
      const idx = order.indexOf(fadingLevel(Math.min(m, 1)))
      expect(idx).toBeGreaterThanOrEqual(last)
      last = idx
    }
  })
})

import { describe, it, expect } from 'vitest'
import { gradeNumeric, gradeExpression, gradeMultipleChoice, gradeWhichDistribution } from './grade'
import type { MultipleChoiceOption } from '../types'

describe('gradeNumeric', () => {
  it('accepts an exact match', () => {
    expect(gradeNumeric('0.5', { kind: 'numeric', value: 0.5, tolerance: 1e-9 }).correct).toBe(true)
  })

  it('accepts a fraction equal to the value', () => {
    expect(gradeNumeric('1/2', { kind: 'numeric', value: 0.5, tolerance: 1e-9 }).correct).toBe(true)
  })

  it('accepts an arithmetic expression within tolerance', () => {
    expect(gradeNumeric('1/6 + 1/6', { kind: 'numeric', value: 1 / 3, tolerance: 1e-6 }).correct).toBe(true)
  })

  it('rejects a wrong value', () => {
    expect(gradeNumeric('0.4', { kind: 'numeric', value: 0.5, tolerance: 1e-9 }).correct).toBe(false)
  })

  it('rejects unparseable input without throwing', () => {
    const r = gradeNumeric('not math', { kind: 'numeric', value: 0.5, tolerance: 1e-9 })
    expect(r.correct).toBe(false)
    expect(r.parseError).toBe(true)
  })

  it('accepts combinatorial forms like C(5,2)', () => {
    expect(gradeNumeric('combinations(5,2)', { kind: 'numeric', value: 10, tolerance: 1e-9 }).correct).toBe(true)
  })
})

describe('gradeExpression (numeric random-sampling equivalence)', () => {
  it('accepts C(n,k) == n!/(k!(n-k)!)', () => {
    const r = gradeExpression('combinations(n,k)', {
      kind: 'expression',
      canonical: 'factorial(n)/(factorial(k)*factorial(n-k))',
      freeVars: ['n', 'k'],
    })
    expect(r.correct).toBe(true)
  })

  it('accepts an algebraically-equal but differently-written expression', () => {
    const r = gradeExpression('n*p', {
      kind: 'expression',
      canonical: 'p*n',
      freeVars: ['n', 'p'],
    })
    expect(r.correct).toBe(true)
  })

  it('rejects a non-equivalent expression', () => {
    const r = gradeExpression('n*p*(1-p)', {
      kind: 'expression',
      canonical: 'n*p',
      freeVars: ['n', 'p'],
    })
    expect(r.correct).toBe(false)
  })

  it('accepts an expression whose free var is only defined on (0,1)', () => {
    // Inverse-CDF style answer: 1-U must stay positive for log to be defined.
    const r = gradeExpression('sqrt(-log(1-U))', {
      kind: 'expression',
      canonical: 'sqrt(-log(1-U))',
      freeVars: ['U'],
    })
    expect(r.correct).toBe(true)
  })

  it('flags right-value-wrong-form vs plain wrong (does not throw on parse error)', () => {
    const r = gradeExpression('garbage(((', {
      kind: 'expression',
      canonical: 'n*p',
      freeVars: ['n', 'p'],
    })
    expect(r.correct).toBe(false)
    expect(r.parseError).toBe(true)
  })
})

describe('gradeMultipleChoice', () => {
  const opts: MultipleChoiceOption[] = [
    { id: 'a', label: '2/3', correct: true },
    { id: 'b', label: '1/2', correct: false, misconception: 'ignores-host-protocol' },
  ]

  it('marks the correct option correct', () => {
    expect(gradeMultipleChoice('a', { kind: 'multiple-choice', options: opts }).correct).toBe(true)
  })

  it('returns the misconception tag when a distractor is chosen', () => {
    const r = gradeMultipleChoice('b', { kind: 'multiple-choice', options: opts })
    expect(r.correct).toBe(false)
    expect(r.misconception).toBe('ignores-host-protocol')
  })
})

describe('gradeWhichDistribution', () => {
  it('accepts the right distribution id', () => {
    const r = gradeWhichDistribution('binomial', { kind: 'which-distribution', distributionId: 'binomial' })
    expect(r.correct).toBe(true)
  })

  it('rejects the wrong distribution id', () => {
    const r = gradeWhichDistribution('hypergeometric', { kind: 'which-distribution', distributionId: 'binomial' })
    expect(r.correct).toBe(false)
  })
})

import { describe, it, expect } from 'vitest'
import { contentBank } from './index'
import { validateBank } from './validate'
import { gradeNumeric, gradeExpression } from '../../core/grading/grade'

const problems = contentBank.problems ?? []
const distributions = contentBank.distributions ?? []

describe('shipped content bank', () => {
  it('passes structural validation with no issues', () => {
    const issues = validateBank(contentBank)
    expect(issues).toEqual([])
  })

  it('covers all 13 units', () => {
    const unitIds = new Set((contentBank.units ?? []).map((u) => u.id))
    expect(unitIds).toEqual(
      new Set(['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13']),
    )
  })

  it('has a healthy number of problems and concepts', () => {
    expect((contentBank.problems ?? []).length).toBeGreaterThanOrEqual(60)
    expect((contentBank.concepts ?? []).length).toBeGreaterThanOrEqual(60)
  })

  it("every which-distribution answer references a real distribution", () => {
    const distIds = new Set(distributions.map((d) => d.id))
    for (const p of problems) {
      if (p.answer.kind === 'which-distribution') {
        expect(distIds.has(p.answer.distributionId)).toBe(true)
      }
    }
  })
})

describe('answer keys are self-consistent (each key grades itself correct)', () => {
  it('numeric answers grade their own value as correct', () => {
    for (const p of problems) {
      if (p.answer.kind === 'numeric') {
        const r = gradeNumeric(String(p.answer.value), p.answer)
        expect(r.correct, `numeric key for ${p.id}`).toBe(true)
      }
    }
  })

  it('expression answers grade their own canonical as correct', () => {
    for (const p of problems) {
      if (p.answer.kind === 'expression') {
        const r = gradeExpression(p.answer.canonical, p.answer)
        expect(r.correct, `expression key for ${p.id}`).toBe(true)
      }
    }
  })
})

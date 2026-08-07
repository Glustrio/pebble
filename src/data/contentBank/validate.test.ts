import { describe, it, expect } from 'vitest'
import { validateBank } from './validate'
import type { ContentBank } from '../repo'

const okUnit = { id: 'u1', number: 1, title: 'Counting', chapterRef: 'B&H Ch. 1', summary: 's', prereqUnitIds: [] }

describe('validateBank', () => {
  it('passes a minimal consistent bank', () => {
    const bank: ContentBank = { units: [okUnit] }
    expect(validateBank(bank)).toEqual([])
  })

  it('flags a concept referencing an unknown unit', () => {
    const bank: ContentBank = {
      units: [okUnit],
      concepts: [{ id: 'c1', unitId: 'ghost', title: 'X', sectionRef: 'B&H §1.1', body: 'b', prereqConceptIds: [] }],
    }
    const issues = validateBank(bank)
    expect(issues.some((i) => i.message.includes('unknown unitId'))).toBe(true)
  })

  it('flags a problem with no strategy tags', () => {
    const bank: ContentBank = {
      units: [okUnit],
      problems: [
        {
          id: 'p1',
          statement: 'stmt',
          difficulty: 'core',
          unitId: 'u1',
          topicTags: ['counting'],
          strategyTags: [],
          steps: [{ prompt: 'p', expression: 'e', justification: 'j' }],
          answer: { kind: 'numeric', value: 1, tolerance: 1e-9 },
          sectionRef: 'B&H §1.4',
        },
      ],
    }
    expect(validateBank(bank).some((i) => i.message.includes('no strategy tags'))).toBe(true)
  })

  it('flags a multiple-choice answer without exactly one correct option', () => {
    const bank: ContentBank = {
      units: [okUnit],
      problems: [
        {
          id: 'p2',
          statement: 'stmt',
          difficulty: 'core',
          unitId: 'u1',
          topicTags: ['t'],
          strategyTags: ['bayes'],
          steps: [{ prompt: 'p', expression: 'e', justification: 'j' }],
          answer: {
            kind: 'multiple-choice',
            options: [
              { id: 'a', label: 'A', correct: true },
              { id: 'b', label: 'B', correct: true },
            ],
          },
          sectionRef: 'B&H §2.3',
        },
      ],
    }
    expect(validateBank(bank).some((i) => i.message.includes('exactly 1 correct'))).toBe(true)
  })

  it('flags a distribution edge pointing at an unknown distribution', () => {
    const bank: ContentBank = {
      units: [okUnit],
      distributions: [
        {
          id: 'binomial',
          name: 'Binomial',
          kind: 'discrete',
          params: 'n, p',
          support: '\\{0,...,n\\}',
          pmfOrPdf: '\\binom{n}{k} p^k (1-p)^{n-k}',
          mean: 'np',
          variance: 'np(1-p)',
          story: 'sum of n iid Bernoulli(p)',
          unitId: 'u1',
          sectionRef: 'B&H §3.3',
        },
      ],
      edges: [{ id: 'e1', from: 'binomial', to: 'ghost', type: 'limiting-approximation-of', label: 'x' }],
    }
    expect(validateBank(bank).some((i) => i.message.includes('edge.to unknown'))).toBe(true)
  })

  it('flags a distribution missing its variance', () => {
    const bank: ContentBank = {
      units: [okUnit],
      distributions: [
        {
          id: 'd1',
          name: 'X',
          kind: 'discrete',
          params: 'p',
          support: '\\{0,1\\}',
          pmfOrPdf: 'p^k(1-p)^{1-k}',
          mean: 'p',
          variance: '',
          story: 'a trial',
          unitId: 'u1',
          sectionRef: 'B&H §3.3',
        },
      ],
    }
    expect(validateBank(bank).some((i) => i.message.includes('missing variance'))).toBe(true)
  })

  it('flags duplicate problem ids', () => {
    const mk = (id: string) => ({
      id,
      statement: 's',
      difficulty: 'core' as const,
      unitId: 'u1',
      topicTags: ['t'],
      strategyTags: ['bayes' as const],
      steps: [{ prompt: 'p', expression: 'e', justification: 'j' }],
      answer: { kind: 'numeric' as const, value: 1, tolerance: 1e-9 },
      sectionRef: 'B&H §1.1',
    })
    const bank: ContentBank = { units: [okUnit], problems: [mk('dup'), mk('dup')] }
    expect(validateBank(bank).some((i) => i.message === 'duplicate problem id')).toBe(true)
  })
})

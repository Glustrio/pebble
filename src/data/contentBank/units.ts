import type { Unit } from '../../core/types'

/**
 * Units 1–4 of Stat 110, mapped to Blitzstein & Hwang chapters. The remaining
 * units (5–13) are authored in Phase 9; the app is built to grow into them.
 */
export const units: Unit[] = [
  {
    id: 'u1',
    number: 1,
    title: 'Probability and Counting',
    chapterRef: 'B&H Ch. 1',
    summary:
      'Sample spaces, the naive definition of probability, counting (multiplication rule, binomial coefficients, sampling), story proofs, and the axioms of probability.',
    prereqUnitIds: [],
  },
  {
    id: 'u2',
    number: 2,
    title: 'Conditional Probability',
    chapterRef: 'B&H Ch. 2',
    summary:
      'Conditioning, Bayes’ rule, the law of total probability, independence, and conditioning as a problem-solving tool. "Conditioning is the soul of statistics."',
    prereqUnitIds: ['u1'],
  },
  {
    id: 'u3',
    number: 3,
    title: 'Random Variables and Their Distributions',
    chapterRef: 'B&H Ch. 3',
    summary:
      'Random variables, PMFs and CDFs, the Bernoulli, Binomial, Hypergeometric and Discrete Uniform distributions, functions of r.v.s, and independence of r.v.s.',
    prereqUnitIds: ['u2'],
  },
  {
    id: 'u4',
    number: 4,
    title: 'Expectation',
    chapterRef: 'B&H Ch. 4',
    summary:
      'Expectation, linearity, the Geometric and Negative Binomial, indicator r.v.s and the fundamental bridge, LOTUS, variance, and the Poisson distribution.',
    prereqUnitIds: ['u3'],
  },
]

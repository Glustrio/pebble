import type { Unit } from '../../core/types'

/** Units 5–13, authored + fact-checked (see design spec Phase 9). */
export const unitsExtended: Unit[] = [
  { id: 'u5', number: 5, title: 'Continuous Random Variables', chapterRef: 'B&H Ch. 5', summary: 'PDFs, Uniform, Universality of the Uniform, Normal, Exponential, and Poisson processes.', prereqUnitIds: ['u4'] },
  { id: 'u6', number: 6, title: 'Moments', chapterRef: 'B&H Ch. 6', summary: 'Moments, skewness and kurtosis, and moment generating functions (MGFs).', prereqUnitIds: ['u5'] },
  { id: 'u7', number: 7, title: 'Joint Distributions', chapterRef: 'B&H Ch. 7', summary: 'Joint, marginal and conditional distributions, 2D LOTUS, covariance and correlation, Multinomial, and Multivariate Normal.', prereqUnitIds: ['u6'] },
  { id: 'u8', number: 8, title: 'Transformations', chapterRef: 'B&H Ch. 8', summary: 'Change of variables and Jacobians, convolutions, Beta, Gamma, the Beta-Gamma connection, and order statistics.', prereqUnitIds: ['u7'] },
  { id: 'u9', number: 9, title: 'Conditional Expectation', chapterRef: 'B&H Ch. 9', summary: 'Conditional expectation given an event or an r.v., Adam\'s Law (iterated expectation), Eve\'s Law (total variance), and projection.', prereqUnitIds: ['u8'] },
  { id: 'u11', number: 11, title: 'Markov Chains', chapterRef: 'B&H Ch. 11', summary: 'The Markov property, transition matrices, stationary distributions, reversibility, and random walks on networks.', prereqUnitIds: ['u9'] },
  { id: 'u13', number: 13, title: 'Poisson Processes', chapterRef: 'B&H Ch. 13', summary: 'One- and multi-dimensional Poisson processes, superposition, thinning, and conditioning.', prereqUnitIds: ['u5'], advanced: true },
]

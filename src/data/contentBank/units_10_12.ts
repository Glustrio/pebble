import type { Unit } from '../../core/types'
import type { ConceptAtom } from '../../core/types'
import type { Problem } from '../../core/types'

/**
 * Units 10 and 12, hand-authored (the workflow's authoring agents for these two
 * stalled). Unit 10: inequalities & limit theorems. Unit 12: MCMC (advanced).
 */
export const unitsInequalitiesMCMC: Unit[] = [
  {
    id: 'u10',
    number: 10,
    title: 'Inequalities and Limit Theorems',
    chapterRef: 'B&H Ch. 10',
    summary:
      'Cauchy–Schwarz, Jensen, Markov, and Chebyshev inequalities; the Law of Large Numbers and the Central Limit Theorem.',
    prereqUnitIds: ['u9'],
  },
  {
    id: 'u12',
    number: 12,
    title: 'Markov Chain Monte Carlo',
    chapterRef: 'B&H Ch. 12',
    summary:
      'Sampling from complex distributions by constructing a Markov chain with the target as its stationary distribution: Metropolis–Hastings and Gibbs sampling.',
    prereqUnitIds: ['u11'],
    advanced: true,
  },
]

export const conceptsInequalitiesMCMC: ConceptAtom[] = [
  // ---- Unit 10 ----
  {
    id: 'u10-c1-markov-ineq',
    unitId: 'u10',
    title: "Markov's inequality",
    sectionRef: 'B&H §10.1',
    body: 'For a nonnegative random variable $X$ and any $a>0$, $P(X \\ge a) \\le \\frac{E(X)}{a}$. It is the crudest tail bound but needs only the mean.',
    prereqConceptIds: [],
  },
  {
    id: 'u10-c2-chebyshev',
    unitId: 'u10',
    title: "Chebyshev's inequality",
    sectionRef: 'B&H §10.1',
    body: 'For any $X$ with mean $\\mu$ and variance $\\sigma^2$, $P(|X-\\mu| \\ge a) \\le \\frac{\\sigma^2}{a^2}$ for $a>0$. Equivalently, $P(|X-\\mu| \\ge k\\sigma) \\le \\frac{1}{k^2}$. Follows from applying Markov to $(X-\\mu)^2$.',
    prereqConceptIds: ['u10-c1-markov-ineq'],
  },
  {
    id: 'u10-c3-jensen',
    unitId: 'u10',
    title: "Jensen's inequality",
    sectionRef: 'B&H §10.1',
    body: 'If $g$ is convex, $E(g(X)) \\ge g(E(X))$; if $g$ is concave, the inequality reverses. Example: $E(X^2) \\ge (E X)^2$ (which is just $\\operatorname{Var}(X) \\ge 0$).',
    prereqConceptIds: [],
  },
  {
    id: 'u10-c4-lln',
    unitId: 'u10',
    title: 'Law of Large Numbers',
    sectionRef: 'B&H §10.2',
    body: 'For i.i.d. $X_1,\\dots,X_n$ with mean $\\mu$, the sample mean $\\bar X_n = \\frac{1}{n}\\sum X_i$ converges to $\\mu$ as $n\\to\\infty$ (weakly, by Chebyshev; and strongly). The empirical average settles to the true mean.',
    prereqConceptIds: ['u10-c2-chebyshev'],
  },
  {
    id: 'u10-c5-clt',
    unitId: 'u10',
    title: 'Central Limit Theorem',
    sectionRef: 'B&H §10.3',
    body: 'For i.i.d. $X_i$ with mean $\\mu$ and variance $\\sigma^2$, the standardized sum converges in distribution to a standard Normal: $\\frac{\\sum_{i=1}^n X_i - n\\mu}{\\sigma\\sqrt{n}} \\to N(0,1)$. Equivalently $\\bar X_n \\approx N(\\mu, \\sigma^2/n)$ for large $n$.',
    prereqConceptIds: ['u10-c4-lln'],
  },
  // ---- Unit 12 ----
  {
    id: 'u12-c1-stationary-target',
    unitId: 'u12',
    title: 'MCMC: sample via a stationary distribution',
    sectionRef: 'B&H §12.1',
    body: 'MCMC samples from a hard target distribution by building a Markov chain whose stationary distribution IS the target. Run the chain long enough and its states are (approximately) draws from the target.',
    prereqConceptIds: [],
  },
  {
    id: 'u12-c2-metropolis',
    unitId: 'u12',
    title: 'Metropolis–Hastings',
    sectionRef: 'B&H §12.1',
    body: 'Propose a move from the current state via a proposal distribution, then accept it with probability $\\min\\left(1, \\frac{s(y)g(x\\mid y)}{s(x)g(y\\mid x)}\\right)$, where $s$ is the (unnormalized) target and $g$ the proposal. Only ratios of the target appear, so the normalizing constant is never needed.',
    prereqConceptIds: ['u12-c1-stationary-target'],
  },
  {
    id: 'u12-c3-gibbs',
    unitId: 'u12',
    title: 'Gibbs sampling',
    sectionRef: 'B&H §12.2',
    body: 'When the full conditionals are tractable, update one coordinate at a time by drawing each from its conditional distribution given all the others. Gibbs is a special case of Metropolis–Hastings with acceptance probability always 1.',
    prereqConceptIds: ['u12-c1-stationary-target'],
  },
  {
    id: 'u12-c4-reversibility',
    unitId: 'u12',
    title: 'Reversibility guarantees the target is stationary',
    sectionRef: 'B&H §12.1',
    body: 'A chain satisfying detailed balance $s(x)P(x,y) = s(y)P(y,x)$ is reversible with respect to $s$, which forces $s$ to be stationary. Metropolis–Hastings is constructed precisely to satisfy detailed balance for the target.',
    prereqConceptIds: ['u12-c1-stationary-target'],
  },
]

export const problemsInequalitiesMCMC: Problem[] = [
  {
    id: 'u10-p1-markov-bound',
    statement:
      'A nonnegative r.v. $X$ has mean $E(X)=4$. Give the best upper bound Markov\u2019s inequality provides for $P(X \\ge 16)$.',
    difficulty: 'intro',
    unitId: 'u10',
    topicTags: ['markov-inequality'],
    strategyTags: ['inequality'],
    steps: [
      { prompt: "Apply Markov's inequality", expression: 'P(X \\ge 16) \\le \\frac{E(X)}{16} = \\frac{4}{16}', justification: 'Markov: P(X≥a) ≤ E(X)/a for nonnegative X.' },
      { prompt: 'Simplify', expression: '\\frac{1}{4}', justification: 'Arithmetic.' },
    ],
    answer: { kind: 'numeric', value: 0.25, tolerance: 1e-9 },
    sectionRef: 'B&H §10.1',
  },
  {
    id: 'u10-p2-chebyshev-bound',
    statement:
      'A r.v. has mean $\\mu=10$ and variance $\\sigma^2=4$. Use Chebyshev to bound $P(|X-10| \\ge 4)$.',
    difficulty: 'core',
    unitId: 'u10',
    topicTags: ['chebyshev'],
    strategyTags: ['inequality'],
    steps: [
      { prompt: "Chebyshev's inequality", expression: 'P(|X-\\mu| \\ge a) \\le \\frac{\\sigma^2}{a^2} = \\frac{4}{16}', justification: 'Chebyshev with a=4.' },
      { prompt: 'Simplify', expression: '\\frac{1}{4}', justification: 'Arithmetic.' },
    ],
    answer: { kind: 'numeric', value: 0.25, tolerance: 1e-9 },
    sectionRef: 'B&H §10.1',
  },
  {
    id: 'u10-p3-jensen-direction',
    statement:
      'For a non-constant r.v. $X$, which is true of $E(X^2)$ versus $(E X)^2$?',
    difficulty: 'intro',
    unitId: 'u10',
    topicTags: ['jensen'],
    strategyTags: ['inequality'],
    steps: [
      { prompt: 'Square is convex, apply Jensen', expression: 'E(X^2) \\ge (E X)^2', justification: 'Jensen for convex g; the gap is Var(X) > 0 for non-constant X.' },
    ],
    answer: {
      kind: 'multiple-choice',
      options: [
        { id: 'a', label: '$E(X^2) > (E X)^2$', correct: true },
        { id: 'b', label: '$E(X^2) < (E X)^2$', correct: false, misconception: 'wrong-jensen-direction' },
        { id: 'c', label: '$E(X^2) = (E X)^2$ always', correct: false, misconception: 'assumes-E-g-equals-g-E' },
      ],
    },
    sectionRef: 'B&H §10.1',
  },
  {
    id: 'u10-p4-clt-sample-mean-var',
    statement:
      'By the CLT, the sample mean of $n$ i.i.d. r.v.s with variance $\\sigma^2$ is approximately Normal. Give its variance in terms of $\\sigma$ (written as sigma) and $n$.',
    difficulty: 'core',
    unitId: 'u10',
    topicTags: ['clt', 'sample-mean'],
    strategyTags: ['inequality'],
    steps: [
      { prompt: 'Variance of a sample mean', expression: '\\operatorname{Var}(\\bar X_n) = \\frac{\\sigma^2}{n}', justification: 'Var of an average of n iid: variance scales by 1/n.' },
    ],
    answer: { kind: 'expression', canonical: 'sigma^2 / n', freeVars: ['sigma', 'n'] },
    sectionRef: 'B&H §10.3',
  },
  {
    id: 'u10-p5-lln-vs-clt',
    statement:
      'As $n \\to \\infty$, the sample mean $\\bar X_n$ of i.i.d. draws converges to which quantity?',
    difficulty: 'intro',
    unitId: 'u10',
    topicTags: ['lln'],
    strategyTags: ['inequality'],
    steps: [
      { prompt: 'Law of Large Numbers', expression: '\\bar X_n \\to \\mu', justification: 'The sample mean converges to the true mean.' },
    ],
    answer: {
      kind: 'multiple-choice',
      options: [
        { id: 'a', label: 'The true mean $\\mu$', correct: true },
        { id: 'b', label: '$0$', correct: false, misconception: 'confuses-lln-with-standardized-sum' },
        { id: 'c', label: 'A Normal distribution', correct: false, misconception: 'confuses-lln-with-clt' },
      ],
    },
    sectionRef: 'B&H §10.2',
  },
  {
    id: 'u12-p1-mh-acceptance',
    statement:
      'In Metropolis\u2013Hastings with a symmetric proposal, the current state has unnormalized target value $s(x)=2$ and the proposed state has $s(y)=3$. What is the acceptance probability?',
    difficulty: 'core',
    unitId: 'u12',
    topicTags: ['mcmc', 'metropolis'],
    strategyTags: ['conditioning-lotp'],
    steps: [
      { prompt: 'Acceptance ratio for symmetric proposal', expression: '\\min\\left(1, \\frac{s(y)}{s(x)}\\right) = \\min\\left(1, \\frac{3}{2}\\right)', justification: 'Symmetric proposal cancels the g terms; move to higher target is always accepted.' },
      { prompt: 'Evaluate', expression: '1', justification: '3/2 > 1, so the min is 1.' },
    ],
    answer: { kind: 'numeric', value: 1, tolerance: 1e-9 },
    sectionRef: 'B&H §12.1',
  },
  {
    id: 'u12-p2-mh-downhill',
    statement:
      'Same symmetric-proposal chain, but now $s(x)=4$ (current) and $s(y)=1$ (proposed). What is the acceptance probability? Give the exact value.',
    difficulty: 'core',
    unitId: 'u12',
    topicTags: ['mcmc', 'metropolis'],
    strategyTags: ['conditioning-lotp'],
    steps: [
      { prompt: 'Acceptance ratio', expression: '\\min\\left(1, \\frac{1}{4}\\right)', justification: 'Downhill move accepted with probability s(y)/s(x).' },
      { prompt: 'Evaluate', expression: '\\frac{1}{4}', justification: 'Arithmetic.' },
    ],
    answer: { kind: 'numeric', value: 0.25, tolerance: 1e-9 },
    sectionRef: 'B&H §12.1',
  },
  {
    id: 'u12-p3-why-mcmc',
    statement:
      'What key quantity does Metropolis\u2013Hastings avoid needing to compute, making it useful for Bayesian posteriors?',
    difficulty: 'intro',
    unitId: 'u12',
    topicTags: ['mcmc'],
    strategyTags: ['conditioning-lotp'],
    steps: [
      { prompt: 'Only ratios of the target appear', expression: '\\frac{s(y)}{s(x)}', justification: 'The normalizing constant cancels in the ratio.' },
    ],
    answer: {
      kind: 'multiple-choice',
      options: [
        { id: 'a', label: 'The normalizing constant of the target distribution', correct: true },
        { id: 'b', label: 'The proposal distribution', correct: false, misconception: 'confuses-proposal-with-normalizer' },
        { id: 'c', label: 'The mean of the target', correct: false, misconception: 'irrelevant-quantity' },
      ],
    },
    sectionRef: 'B&H §12.1',
  },
]

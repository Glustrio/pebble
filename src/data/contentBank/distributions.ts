import type { Distribution, DistributionEdge } from '../../core/types'

/**
 * Named distributions introduced through Unit 4, each taught via its generative
 * "story" (Stat 110's core pedagogy). All formulas are LaTeX. Continuous
 * distributions (Uniform, Normal, Exponential, Beta, Gamma, …) arrive in Phase 9
 * with Units 5+.
 */
export const distributions: Distribution[] = [
  {
    id: 'bernoulli',
    name: 'Bernoulli',
    kind: 'discrete',
    params: 'p \\in [0,1]',
    support: 'k \\in \\{0, 1\\}',
    pmfOrPdf: 'P(X=k) = p^k (1-p)^{1-k}',
    cdf: 'F(x) = 0 \\text{ for } x<0,\\ 1-p \\text{ for } 0 \\le x < 1,\\ 1 \\text{ for } x \\ge 1',
    mean: 'p',
    variance: 'p(1-p)',
    mgf: 'M(t) = 1 - p + p e^{t}',
    story:
      'An indicator of a single trial (a "success/failure" experiment): X = 1 with probability p, else 0.',
    rCommand: 'rbinom(n, 1, p)',
    unitId: 'u3',
    sectionRef: 'B&H §3.3',
  },
  {
    id: 'binomial',
    name: 'Binomial',
    kind: 'discrete',
    params: 'n \\in \\{0,1,2,\\dots\\},\\ p \\in [0,1]',
    support: 'k \\in \\{0, 1, \\dots, n\\}',
    pmfOrPdf: 'P(X=k) = \\binom{n}{k} p^k (1-p)^{n-k}',
    mean: 'np',
    variance: 'np(1-p)',
    mgf: 'M(t) = (1 - p + p e^{t})^{n}',
    story:
      'The number of successes in n independent Bernoulli(p) trials. Equivalently, a sum of n i.i.d. Bernoulli(p) indicators.',
    rCommand: 'rbinom(n_draws, size = n, prob = p)',
    unitId: 'u3',
    sectionRef: 'B&H §3.3',
  },
  {
    id: 'hypergeometric',
    name: 'Hypergeometric',
    kind: 'discrete',
    params: 'w \\text{ (white)},\\ b \\text{ (black)},\\ n \\text{ (draws)}',
    support: 'k \\in \\{\\max(0, n-b), \\dots, \\min(n, w)\\}',
    pmfOrPdf: 'P(X=k) = \\dfrac{\\binom{w}{k}\\binom{b}{n-k}}{\\binom{w+b}{n}}',
    mean: 'n\\,\\dfrac{w}{w+b}',
    variance: 'n\\,\\dfrac{w}{w+b}\\,\\dfrac{b}{w+b}\\,\\dfrac{w+b-n}{w+b-1}',
    story:
      'The number of white balls when drawing n balls WITHOUT replacement from an urn with w white and b black balls. Sampling without replacement induces dependence (hence the finite-population correction in the variance).',
    rCommand: 'rhyper(nn, m = w, n = b, k = n)',
    unitId: 'u3',
    sectionRef: 'B&H §3.4',
  },
  {
    id: 'discrete-uniform',
    name: 'Discrete Uniform',
    kind: 'discrete',
    params: 'consecutive integers \\{a, a+1, \\dots, b\\},\\ m = b-a+1 \\text{ values}',
    support: 'k \\in \\{a, a+1, \\dots, b\\}',
    pmfOrPdf: 'P(X=k) = \\dfrac{1}{m} \\text{ for each } k \\in \\{a,\\dots,b\\}',
    mean: '\\dfrac{a+b}{2}',
    variance: '\\dfrac{(b-a+1)^2 - 1}{12} = \\dfrac{m^2 - 1}{12}',
    story:
      'A uniformly random pick from the consecutive integers a through b: every value is equally likely. The prototype for the naive definition of probability. (For a general finite set, use the mean and variance of the specific values.)',
    rCommand: 'sample(a:b, size, replace = TRUE)',
    unitId: 'u3',
    sectionRef: 'B&H §3.5',
  },
  {
    id: 'geometric',
    name: 'Geometric',
    kind: 'discrete',
    params: 'p \\in (0,1]',
    support: 'k \\in \\{0, 1, 2, \\dots\\}',
    pmfOrPdf: 'P(X=k) = (1-p)^k\\, p',
    mean: '\\dfrac{1-p}{p}',
    variance: '\\dfrac{1-p}{p^2}',
    mgf: 'M(t) = \\dfrac{p}{1 - (1-p)e^{t}}, \\quad t < -\\ln(1-p)',
    story:
      'The number of FAILURES before the first success in i.i.d. Bernoulli(p) trials. (Stat 110 convention: counts failures, so support starts at 0.) It is memoryless.',
    rCommand: 'rgeom(n, prob = p)',
    unitId: 'u4',
    sectionRef: 'B&H §4.3',
  },
  {
    id: 'negative-binomial',
    name: 'Negative Binomial',
    kind: 'discrete',
    params: 'r \\in \\{1,2,\\dots\\},\\ p \\in (0,1]',
    support: 'k \\in \\{0, 1, 2, \\dots\\}',
    pmfOrPdf: 'P(X=k) = \\binom{k + r - 1}{r - 1} p^{r} (1-p)^{k}',
    mean: '\\dfrac{r(1-p)}{p}',
    variance: '\\dfrac{r(1-p)}{p^2}',
    mgf: 'M(t) = \\left(\\dfrac{p}{1 - (1-p)e^{t}}\\right)^{r}, \\quad t < -\\ln(1-p)',
    story:
      'The number of failures before the r-th success in i.i.d. Bernoulli(p) trials. A sum of r i.i.d. Geometric(p) random variables.',
    rCommand: 'rnbinom(n, size = r, prob = p)',
    unitId: 'u4',
    sectionRef: 'B&H §4.3',
  },
  {
    id: 'poisson',
    name: 'Poisson',
    kind: 'discrete',
    params: '\\lambda > 0',
    support: 'k \\in \\{0, 1, 2, \\dots\\}',
    pmfOrPdf: 'P(X=k) = \\dfrac{e^{-\\lambda} \\lambda^{k}}{k!}',
    mean: '\\lambda',
    variance: '\\lambda',
    mgf: 'M(t) = e^{\\lambda (e^{t} - 1)}',
    story:
      'A count of events that occur at rate λ, when there are many independent opportunities each with small probability (the Poisson paradigm). Mean equals variance.',
    rCommand: 'rpois(n, lambda)',
    unitId: 'u4',
    sectionRef: 'B&H §4.7',
  },
]

/** Typed edges of the distribution family tree reachable through Unit 4. */
export const distributionEdges: DistributionEdge[] = [
  {
    id: 'edge-bern-binom',
    from: 'bernoulli',
    to: 'binomial',
    type: 'sum-of-iid',
    label: 'A sum of n i.i.d. Bernoulli(p) is Binomial(n, p).',
  },
  {
    id: 'edge-geom-negbin',
    from: 'geometric',
    to: 'negative-binomial',
    type: 'sum-of-iid',
    label: 'A sum of r i.i.d. Geometric(p) is Negative Binomial(r, p).',
  },
  {
    id: 'edge-binom-poisson',
    from: 'binomial',
    to: 'poisson',
    type: 'limiting-approximation-of',
    label: 'Bin(n, p) → Pois(λ) as n → ∞, p → 0 with np → λ (Poisson paradigm).',
  },
  {
    id: 'edge-hyper-binom',
    from: 'hypergeometric',
    to: 'binomial',
    type: 'limiting-approximation-of',
    label:
      'Sampling without replacement → with replacement: Hypergeometric → Binomial as the population grows with fixed p.',
  },
  {
    id: 'edge-bernoulli-binom-special',
    from: 'binomial',
    to: 'bernoulli',
    type: 'special-case-of',
    label: 'Bernoulli(p) = Binomial(1, p).',
  },
]

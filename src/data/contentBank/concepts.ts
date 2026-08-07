import type { ConceptAtom } from '../../core/types'

/**
 * Concept atoms — the smallest teachable ideas, each the unit of mastery
 * tracking and spaced review. Bodies use LaTeX inline math delimited by $...$.
 */
export const concepts: ConceptAtom[] = [
  // ---- Unit 1: Probability and Counting ----
  {
    id: 'naive-definition',
    unitId: 'u1',
    title: 'Naive definition of probability',
    sectionRef: 'B&H §1.3',
    body: 'When a finite sample space $S$ has equally likely outcomes, $P(A) = \\frac{|A|}{|S|}$: the number of outcomes favorable to $A$ divided by the total. Only valid under symmetry / equally likely outcomes.',
    prereqConceptIds: [],
  },
  {
    id: 'multiplication-rule',
    unitId: 'u1',
    title: 'Multiplication rule (counting)',
    sectionRef: 'B&H §1.4',
    body: 'If an experiment has $n_1$ possible outcomes for a first stage and, for each, $n_2$ for a second stage, then there are $n_1 n_2$ overall. Extends to any number of stages.',
    prereqConceptIds: ['naive-definition'],
  },
  {
    id: 'binomial-coefficient',
    unitId: 'u1',
    title: 'Binomial coefficient (combinations)',
    sectionRef: 'B&H §1.4',
    body: 'The number of ways to choose $k$ items from $n$ without regard to order is $\\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!}$. Order matters $\\Rightarrow$ use permutations $\\frac{n!}{(n-k)!}$ instead.',
    prereqConceptIds: ['multiplication-rule'],
  },
  {
    id: 'inclusion-exclusion',
    unitId: 'u1',
    title: 'Inclusion–exclusion',
    sectionRef: 'B&H §1.6',
    body: 'For events, $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$. For $n$ events, alternate adding singles, subtracting pairs, adding triples, and so on.',
    prereqConceptIds: ['naive-definition'],
  },
  {
    id: 'story-proof',
    unitId: 'u1',
    title: 'Story proofs',
    sectionRef: 'B&H §1.5',
    body: 'Prove an identity by interpreting both sides as counts of the same set (double counting). Example: $\\binom{n}{k} = \\binom{n}{n-k}$ because choosing $k$ to include is the same as choosing $n-k$ to exclude.',
    prereqConceptIds: ['binomial-coefficient'],
  },

  // ---- Unit 2: Conditional Probability ----
  {
    id: 'conditional-definition',
    unitId: 'u2',
    title: 'Definition of conditional probability',
    sectionRef: 'B&H §2.2',
    body: '$P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$ when $P(B) > 0$. Conditioning shrinks the sample space to $B$ and renormalizes.',
    prereqConceptIds: [],
  },
  {
    id: 'bayes-rule',
    unitId: 'u2',
    title: "Bayes' rule",
    sectionRef: 'B&H §2.3',
    body: '$P(A \\mid B) = \\frac{P(B \\mid A)\\,P(A)}{P(B)}$. Do not confuse $P(A\\mid B)$ with $P(B\\mid A)$ (the "prosecutor\'s fallacy"), and do not ignore the base rate $P(A)$.',
    prereqConceptIds: ['conditional-definition'],
  },
  {
    id: 'law-of-total-probability',
    unitId: 'u2',
    title: 'Law of total probability',
    sectionRef: 'B&H §2.3',
    body: 'If $B_1, \\dots, B_n$ partition the sample space, then $P(A) = \\sum_i P(A \\mid B_i) P(B_i)$. Condition on a partition to break a hard probability into cases.',
    prereqConceptIds: ['conditional-definition'],
  },
  {
    id: 'independence-events',
    unitId: 'u2',
    title: 'Independence of events',
    sectionRef: 'B&H §2.5',
    body: '$A$ and $B$ are independent iff $P(A \\cap B) = P(A)P(B)$, equivalently $P(A\\mid B)=P(A)$. Independence is NOT the same as being mutually exclusive.',
    prereqConceptIds: ['conditional-definition'],
  },

  // ---- Unit 3: Random Variables and Their Distributions ----
  {
    id: 'random-variable',
    unitId: 'u3',
    title: 'Random variable',
    sectionRef: 'B&H §3.1',
    body: 'A random variable is a function from the sample space $S$ to the real line: it assigns a number to each outcome. It is not itself a number.',
    prereqConceptIds: [],
  },
  {
    id: 'pmf',
    unitId: 'u3',
    title: 'Probability mass function (PMF)',
    sectionRef: 'B&H §3.2',
    body: 'For a discrete r.v. $X$, the PMF is $p_X(k) = P(X = k)$. It must satisfy $p_X(k) \\ge 0$ and $\\sum_k p_X(k) = 1$.',
    prereqConceptIds: ['random-variable'],
  },
  {
    id: 'cdf',
    unitId: 'u3',
    title: 'Cumulative distribution function (CDF)',
    sectionRef: 'B&H §3.6',
    body: 'The CDF is $F_X(x) = P(X \\le x)$. It is nondecreasing, right-continuous, and goes from 0 to 1. Works for discrete and continuous r.v.s alike.',
    prereqConceptIds: ['pmf'],
  },
  {
    id: 'independence-rvs',
    unitId: 'u3',
    title: 'Independence of random variables',
    sectionRef: 'B&H §3.8',
    body: '$X$ and $Y$ are independent iff $P(X \\le x, Y \\le y) = P(X \\le x)P(Y \\le y)$ for all $x, y$ (jointly, for the discrete case, the joint PMF factors).',
    prereqConceptIds: ['pmf'],
  },

  // ---- Unit 4: Expectation ----
  {
    id: 'expectation-definition',
    unitId: 'u4',
    title: 'Definition of expectation',
    sectionRef: 'B&H §4.1',
    body: 'For a discrete r.v., $E(X) = \\sum_x x\\, P(X = x)$, a weighted average of the values by their probabilities.',
    prereqConceptIds: ['pmf'],
  },
  {
    id: 'linearity-expectation',
    unitId: 'u4',
    title: 'Linearity of expectation',
    sectionRef: 'B&H §4.2',
    body: '$E(X + Y) = E(X) + E(Y)$ and $E(cX) = cE(X)$, ALWAYS — even when $X$ and $Y$ are dependent. This is the workhorse of expectation problems.',
    prereqConceptIds: ['expectation-definition'],
  },
  {
    id: 'indicator-fundamental-bridge',
    unitId: 'u4',
    title: 'Indicator r.v.s and the fundamental bridge',
    sectionRef: 'B&H §4.4',
    body: 'For the indicator $I_A$ of an event $A$, $E(I_A) = P(A)$ (the "fundamental bridge"). Combined with linearity, decomposing a count into indicators computes its expectation even under dependence.',
    prereqConceptIds: ['linearity-expectation'],
  },
  {
    id: 'lotus',
    unitId: 'u4',
    title: 'LOTUS (law of the unconscious statistician)',
    sectionRef: 'B&H §4.5',
    body: '$E(g(X)) = \\sum_x g(x)\\, P(X = x)$ — you do NOT need the distribution of $g(X)$. Beware: $E(g(X)) \\ne g(E(X))$ in general (only for linear $g$).',
    prereqConceptIds: ['expectation-definition'],
  },
  {
    id: 'variance',
    unitId: 'u4',
    title: 'Variance',
    sectionRef: 'B&H §4.6',
    body: '$\\operatorname{Var}(X) = E\\big[(X - E X)^2\\big] = E(X^2) - (E X)^2$. Variance is nonnegative and has squared units; the standard deviation is $\\sqrt{\\operatorname{Var}(X)}$.',
    prereqConceptIds: ['lotus'],
  },
]

import type { Problem } from '../../core/types'

/**
 * Original practice problems in the Stat 110 style, each citing a textbook
 * section and tagged with the problem-solving strategy it exercises (the
 * orthogonal dimension that powers interleaving). Numeric/expression answers are
 * the graded key — they are checked by the core grader, so they must be exact.
 *
 * These are ORIGINAL items (not transcriptions of Harvard's CC BY-NC-SA sets);
 * they deep-link to the corresponding lecture for further study.
 */
export const problems: Problem[] = [
  // ---------------- Unit 1: Counting ----------------
  {
    id: 'u1-p1-committee',
    statement:
      'A club has 10 members. How many ways can a committee of 3 be chosen (order does not matter)?',
    difficulty: 'intro',
    unitId: 'u1',
    topicTags: ['counting', 'combinations'],
    strategyTags: ['naive-probability'],
    steps: [
      { prompt: 'Order matters?', expression: '\\text{No — a committee is a set.}', justification: 'Choosing a set is a combination, not a permutation.' },
      { prompt: 'Apply the binomial coefficient', expression: '\\binom{10}{3} = \\frac{10!}{3!\\,7!}', justification: 'Number of ways to choose 3 of 10 without order.' },
      { prompt: 'Compute', expression: '\\frac{10 \\cdot 9 \\cdot 8}{3 \\cdot 2 \\cdot 1} = 120', justification: 'Arithmetic.' },
    ],
    answer: { kind: 'numeric', value: 120, tolerance: 1e-9 },
    sectionRef: 'B&H §1.4',
    lectureUrl: 'https://www.youtube.com/watch?v=KbB0FjPg0mw',
  },
  {
    id: 'u1-p2-birthday-pairs',
    statement:
      'In a room of 23 people, how many distinct pairs of people are there? (This is why the birthday problem needs so few people.)',
    difficulty: 'intro',
    unitId: 'u1',
    topicTags: ['counting', 'birthday-problem'],
    strategyTags: ['naive-probability', 'complement-counting'],
    steps: [
      { prompt: 'Count unordered pairs', expression: '\\binom{23}{2}', justification: 'A pair is an unordered choice of 2 people.' },
      { prompt: 'Compute', expression: '\\frac{23 \\cdot 22}{2} = 253', justification: 'Arithmetic.' },
    ],
    answer: { kind: 'numeric', value: 253, tolerance: 1e-9 },
    sectionRef: 'B&H §1.4',
  },
  {
    id: 'u1-p3-choose-symmetry',
    statement:
      'Give an expression, in terms of $n$ and $k$, for the number of ways to choose $k$ of $n$ items without regard to order.',
    difficulty: 'intro',
    unitId: 'u1',
    topicTags: ['counting'],
    strategyTags: ['naive-probability'],
    steps: [
      { prompt: 'Definition of the binomial coefficient', expression: '\\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!}', justification: 'Standard combinations formula.' },
    ],
    answer: { kind: 'expression', canonical: 'factorial(n)/(factorial(k)*factorial(n-k))', freeVars: ['n', 'k'] },
    sectionRef: 'B&H §1.4',
  },
  {
    id: 'u1-p4-vandermonde-proof',
    statement:
      "Prove Vandermonde's identity $\\binom{m+n}{k} = \\sum_{j=0}^{k} \\binom{m}{j}\\binom{n}{k-j}$ with a story proof.",
    difficulty: 'challenge',
    unitId: 'u1',
    topicTags: ['counting', 'story-proof'],
    strategyTags: ['story-proof'],
    steps: [
      { prompt: 'Set up both sides as counting the same thing', expression: '\\text{Choose } k \\text{ people from } m \\text{ women and } n \\text{ men.}', justification: 'Double counting: interpret both sides as one count.' },
      { prompt: 'Left side', expression: '\\binom{m+n}{k}', justification: 'Choose k from all m+n people directly.' },
      { prompt: 'Right side', expression: '\\sum_{j=0}^{k} \\binom{m}{j}\\binom{n}{k-j}', justification: 'Condition on choosing j women and k-j men; sum over j.' },
    ],
    answer: {
      kind: 'self-graded-proof',
      modelAnswer:
        'Count the ways to choose a committee of $k$ from $m$ women and $n$ men. Directly, this is $\\binom{m+n}{k}$. Alternatively, if the committee has $j$ women (and $k-j$ men), there are $\\binom{m}{j}\\binom{n}{k-j}$ ways; summing over $j=0,\\dots,k$ gives the same count. Since both count the same set, they are equal.',
      rubric: [
        'Identifies a single set both sides count',
        'Left side = choose k from m+n directly',
        'Right side = condition on number of women j, then sum',
        'Concludes equality by double counting',
      ],
    },
    sectionRef: 'B&H §1.5',
  },

  // ---------------- Unit 2: Conditional Probability & Bayes ----------------
  {
    id: 'u2-p1-disease-test',
    statement:
      'A disease affects 1% of a population. A test has 95% sensitivity ($P(+\\mid D)=0.95$) and 90% specificity ($P(-\\mid D^c)=0.90$). Given a positive test, what is the probability of disease? Round to 3 decimals.',
    difficulty: 'core',
    unitId: 'u2',
    topicTags: ['bayes', 'base-rate'],
    strategyTags: ['bayes', 'conditioning-lotp'],
    steps: [
      { prompt: 'Law of total probability for $P(+)$', expression: 'P(+) = 0.95\\cdot 0.01 + 0.10\\cdot 0.99', justification: 'Condition on disease status; false-positive rate is 1-0.90=0.10.' },
      { prompt: 'Evaluate', expression: 'P(+) = 0.0095 + 0.099 = 0.1085', justification: 'Arithmetic.' },
      { prompt: "Bayes' rule", expression: 'P(D\\mid +) = \\frac{0.95 \\cdot 0.01}{0.1085} = \\frac{0.0095}{0.1085}', justification: 'Posterior = likelihood × prior / evidence.' },
      { prompt: 'Compute', expression: '\\approx 0.0876', justification: 'Arithmetic; the low base rate keeps the posterior small.' },
    ],
    answer: { kind: 'numeric', value: 0.0876, tolerance: 5e-4 },
    sectionRef: 'B&H §2.3',
    lectureUrl: 'https://www.youtube.com/watch?v=JzDvVgNDxo8',
  },
  {
    id: 'u2-p2-inverse-fallacy',
    statement:
      'A test is positive. Which quantity is the probability that you actually have the disease?',
    difficulty: 'intro',
    unitId: 'u2',
    topicTags: ['bayes', 'misconception'],
    strategyTags: ['bayes'],
    steps: [
      { prompt: 'Identify the conditioning', expression: 'P(D \\mid +)', justification: 'We are told the test is positive and ask about disease.' },
    ],
    answer: {
      kind: 'multiple-choice',
      options: [
        { id: 'a', label: '$P(D \\mid +)$', correct: true },
        { id: 'b', label: '$P(+ \\mid D)$ (the sensitivity)', correct: false, misconception: 'confuses-inverse-conditional' },
        { id: 'c', label: '$P(D)$ (the base rate)', correct: false, misconception: 'ignores-evidence' },
        { id: 'd', label: '$P(+)$', correct: false, misconception: 'confuses-evidence-with-posterior' },
      ],
    },
    sectionRef: 'B&H §2.3',
  },
  {
    id: 'u2-p3-two-cards',
    statement:
      'Two cards are drawn without replacement from a standard 52-card deck. What is the probability both are aces? Give the exact value as a fraction.',
    difficulty: 'core',
    unitId: 'u2',
    topicTags: ['conditional', 'counting'],
    strategyTags: ['conditioning-lotp'],
    steps: [
      { prompt: 'Multiply conditional probabilities', expression: 'P(\\text{both aces}) = \\frac{4}{52}\\cdot\\frac{3}{51}', justification: 'First ace 4/52, then 3 aces left of 51 cards.' },
      { prompt: 'Simplify', expression: '\\frac{12}{2652} = \\frac{1}{221}', justification: 'Arithmetic.' },
    ],
    answer: { kind: 'numeric', value: 1 / 221, tolerance: 1e-6 },
    sectionRef: 'B&H §2.2',
  },

  // ---------------- Unit 3: Random Variables & Distributions ----------------
  {
    id: 'u3-p1-which-dist-without-replacement',
    statement:
      'An urn has 7 red and 3 blue balls. You draw 4 without replacement and count the reds. Which named distribution describes the count?',
    difficulty: 'core',
    unitId: 'u3',
    topicTags: ['distributions', 'recognition'],
    strategyTags: ['symmetry'],
    steps: [
      { prompt: 'With or without replacement?', expression: '\\text{Without — dependence between draws.}', justification: 'Sampling without replacement is the Hypergeometric story.' },
    ],
    answer: { kind: 'which-distribution', distributionId: 'hypergeometric', params: 'w=7,\\ b=3,\\ n=4' },
    sectionRef: 'B&H §3.4',
  },
  {
    id: 'u3-p2-which-dist-fixed-trials',
    statement:
      'You flip a biased coin ($P(H)=0.3$) exactly 10 times and count heads. Which named distribution describes the count?',
    difficulty: 'intro',
    unitId: 'u3',
    topicTags: ['distributions', 'recognition'],
    strategyTags: ['indicators-linearity'],
    steps: [
      { prompt: 'Fixed number of independent trials, count successes', expression: '\\text{Binomial}(n=10, p=0.3)', justification: 'n fixed, independent, constant p ⇒ Binomial.' },
    ],
    answer: { kind: 'which-distribution', distributionId: 'binomial', params: 'n=10,\\ p=0.3' },
    sectionRef: 'B&H §3.3',
  },
  {
    id: 'u3-p3-binom-pmf',
    statement:
      'For $X \\sim \\text{Bin}(5, 1/2)$, compute $P(X = 2)$. Give the exact value.',
    difficulty: 'core',
    unitId: 'u3',
    topicTags: ['binomial', 'pmf'],
    strategyTags: ['naive-probability'],
    steps: [
      { prompt: 'Binomial PMF', expression: 'P(X=2) = \\binom{5}{2}(1/2)^2(1/2)^3', justification: 'Binomial pmf with n=5, k=2, p=1/2.' },
      { prompt: 'Evaluate', expression: '10 \\cdot \\frac{1}{32} = \\frac{10}{32} = \\frac{5}{16}', justification: 'Arithmetic.' },
    ],
    answer: { kind: 'numeric', value: 5 / 16, tolerance: 1e-9 },
    sectionRef: 'B&H §3.3',
  },

  // ---------------- Unit 4: Expectation ----------------
  {
    id: 'u4-p1-binomial-mean',
    statement:
      'Give the expectation of $X \\sim \\text{Bin}(n, p)$ in terms of $n$ and $p$, using indicator r.v.s and linearity.',
    difficulty: 'core',
    unitId: 'u4',
    topicTags: ['expectation', 'binomial'],
    strategyTags: ['indicators-linearity'],
    steps: [
      { prompt: 'Decompose into indicators', expression: 'X = \\sum_{i=1}^n I_i,\\ I_i \\sim \\text{Bern}(p)', justification: 'A Binomial is a sum of n Bernoulli indicators.' },
      { prompt: 'Fundamental bridge + linearity', expression: 'E(X) = \\sum_{i=1}^n E(I_i) = \\sum_{i=1}^n p = np', justification: 'E(I_i)=P(success)=p; linearity holds regardless of dependence.' },
    ],
    answer: { kind: 'expression', canonical: 'n*p', freeVars: ['n', 'p'] },
    sectionRef: 'B&H §4.4',
    lectureUrl: 'https://www.youtube.com/watch?v=Uzu9POsad7Y',
  },
  {
    id: 'u4-p2-lotus-vs-g-of-mean',
    statement:
      'Let $X$ take values $1$ and $3$ each with probability $1/2$. Compute $E(X^2)$.',
    difficulty: 'core',
    unitId: 'u4',
    topicTags: ['expectation', 'lotus'],
    strategyTags: ['lotus'],
    steps: [
      { prompt: 'Apply LOTUS', expression: 'E(X^2) = 1^2\\cdot\\tfrac12 + 3^2\\cdot\\tfrac12', justification: 'LOTUS: sum g(x)p(x) without finding the distribution of X^2.' },
      { prompt: 'Evaluate', expression: '\\tfrac12 + \\tfrac92 = 5', justification: 'Arithmetic. Note this differs from (E X)^2 = 4.' },
    ],
    answer: { kind: 'numeric', value: 5, tolerance: 1e-9 },
    sectionRef: 'B&H §4.5',
  },
  {
    id: 'u4-p3-jensen-misconception',
    statement:
      'For the $X$ above (values 1 and 3, each prob 1/2), a student claims $E(X^2) = (E X)^2$. What is $(E X)^2$, and is the claim right?',
    difficulty: 'core',
    unitId: 'u4',
    topicTags: ['expectation', 'misconception', 'lotus'],
    strategyTags: ['lotus'],
    steps: [
      { prompt: 'Compute $(E X)^2$', expression: '(E X)^2 = 2^2 = 4', justification: 'E(X)=2, so (E X)^2=4.' },
      { prompt: 'Compare', expression: 'E(X^2)=5 \\ne 4', justification: 'By Jensen, E(X^2) >= (E X)^2 with equality only if X is constant.' },
    ],
    answer: {
      kind: 'multiple-choice',
      options: [
        { id: 'a', label: '$(E X)^2 = 4$, and the claim is wrong (in general $E(g(X)) \\ne g(E(X))$)', correct: true },
        { id: 'b', label: '$(E X)^2 = 4$, and the claim is right', correct: false, misconception: 'assumes-E-g-equals-g-E' },
        { id: 'c', label: '$(E X)^2 = 5$, and the claim is right', correct: false, misconception: 'confuses-EX2-with-EX-squared' },
      ],
    },
    sectionRef: 'B&H §4.6',
  },
  {
    id: 'u4-p4-poisson-mean',
    statement: 'Give both the mean and the variance of $X \\sim \\text{Pois}(\\lambda)$. (Enter the mean.)',
    difficulty: 'intro',
    unitId: 'u4',
    topicTags: ['poisson', 'expectation'],
    strategyTags: ['lotus'],
    steps: [
      { prompt: 'Recall the Poisson', expression: 'E(X) = \\lambda,\\quad \\operatorname{Var}(X) = \\lambda', justification: 'Both mean and variance of a Poisson equal its rate λ.' },
    ],
    answer: { kind: 'expression', canonical: 'lambda', freeVars: ['lambda'] },
    sectionRef: 'B&H §4.7',
  },
  {
    id: 'u4-p5-geometric-mean',
    statement:
      'For $X \\sim \\text{Geom}(p)$ counting failures before the first success, give $E(X)$ in terms of $p$.',
    difficulty: 'core',
    unitId: 'u4',
    topicTags: ['geometric', 'expectation'],
    strategyTags: ['first-step-analysis'],
    steps: [
      { prompt: 'First-step analysis', expression: 'E(X) = (1-p)(1 + E(X))', justification: 'With prob 1-p, one failure occurs and we restart (memorylessness).' },
      { prompt: 'Solve', expression: 'E(X) = \\frac{1-p}{p}', justification: 'Algebra.' },
    ],
    answer: { kind: 'expression', canonical: '(1-p)/p', freeVars: ['p'] },
    sectionRef: 'B&H §4.3',
  },
]

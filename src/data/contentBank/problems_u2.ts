import type { Problem } from '../../core/types'

/**
 * Additional Unit 2 (conditional probability & Bayes) problems, hand-authored
 * (the workflow's u2 author stalled). Answer keys are verified by the bank test's
 * self-consistency check.
 */
export const problemsU2: Problem[] = [
  {
    id: 'u2-px-lotp-two-factories',
    statement:
      'Two factories supply widgets: factory A makes 60% of them with a 2% defect rate, factory B makes 40% with a 5% defect rate. A widget is picked at random. What is the probability it is defective? Round to 4 decimals.',
    difficulty: 'core',
    unitId: 'u2',
    topicTags: ['law-of-total-probability', 'conditioning'],
    strategyTags: ['conditioning-lotp'],
    steps: [
      { prompt: 'Condition on the factory (law of total probability)', expression: 'P(D) = P(D\\mid A)P(A) + P(D\\mid B)P(B)', justification: 'A and B partition the source of the widget.' },
      { prompt: 'Plug in', expression: '0.02\\cdot 0.60 + 0.05\\cdot 0.40 = 0.012 + 0.020', justification: 'Arithmetic.' },
      { prompt: 'Total', expression: '0.032', justification: 'Sum the two cases.' },
    ],
    answer: { kind: 'numeric', value: 0.032, tolerance: 1e-4 },
    sectionRef: 'B&H §2.3',
  },
  {
    id: 'u2-px-bayes-which-factory',
    statement:
      'Continuing the previous scenario (A: 60%, 2% defective; B: 40%, 5% defective): given that a widget IS defective, what is the probability it came from factory B? Round to 4 decimals.',
    difficulty: 'core',
    unitId: 'u2',
    topicTags: ['bayes'],
    strategyTags: ['bayes', 'conditioning-lotp'],
    steps: [
      { prompt: "Bayes' rule", expression: 'P(B\\mid D) = \\frac{P(D\\mid B)P(B)}{P(D)} = \\frac{0.05\\cdot 0.40}{0.032}', justification: 'Posterior = likelihood × prior / evidence; P(D)=0.032 from the previous part.' },
      { prompt: 'Evaluate', expression: '\\frac{0.020}{0.032} = 0.625', justification: 'Arithmetic — B is responsible for a majority of defects despite making fewer widgets.' },
    ],
    answer: { kind: 'numeric', value: 0.625, tolerance: 1e-4 },
    sectionRef: 'B&H §2.3',
  },
  {
    id: 'u2-px-independence-vs-mutual',
    statement:
      'Events $A$ and $B$ each have positive probability and are mutually exclusive ($A \\cap B = \\varnothing$). Are they independent?',
    difficulty: 'core',
    unitId: 'u2',
    topicTags: ['independence', 'misconception'],
    strategyTags: ['conditioning-lotp'],
    steps: [
      { prompt: 'Check the independence condition', expression: 'P(A\\cap B) = 0 \\ \\text{but}\\ P(A)P(B) > 0', justification: 'Mutually exclusive means the intersection is empty, so its probability is 0.' },
      { prompt: 'Compare', expression: '0 \\ne P(A)P(B)', justification: 'Since both are positive, the product is positive — the independence equation fails.' },
    ],
    answer: {
      kind: 'multiple-choice',
      options: [
        { id: 'a', label: 'No — mutually exclusive events with positive probability are dependent', correct: true },
        { id: 'b', label: 'Yes — mutually exclusive events are always independent', correct: false, misconception: 'conflates-exclusive-with-independent' },
        { id: 'c', label: 'Only if $P(A)=P(B)$', correct: false, misconception: 'spurious-condition' },
      ],
    },
    sectionRef: 'B&H §2.5',
  },
]

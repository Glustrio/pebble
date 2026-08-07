import type { SimulationMeta, ParadoxCaseStudy } from '../../core/types'

/**
 * Simulation metadata (the kernels live in core/sim/kernels.ts) and the paradox
 * case studies that use them. Each paradox isolates one misconception and is
 * revisitable across units.
 */
export const sims: SimulationMeta[] = [
  {
    id: 'sim-monty-hall',
    title: 'Monty Hall',
    kernelId: 'monty-hall',
    description:
      'Three doors, one car. You pick one; the host (who knows) opens a goat door; you may switch. Does switching help?',
    params: [{ key: 'switch', label: 'Switch doors?', min: 0, max: 1, step: 1, default: 1 }],
    theoretical: 'Switching wins with probability 2/3; staying wins 1/3.',
    defaultTrials: 10000,
  },
  {
    id: 'sim-birthday',
    title: 'Birthday Problem',
    kernelId: 'birthday',
    description:
      'With k people in a room, what is the chance that at least two share a birthday?',
    params: [
      { key: 'people', label: 'Number of people', min: 2, max: 60, step: 1, default: 23 },
      { key: 'days', label: 'Days in year', min: 2, max: 365, step: 1, default: 365 },
    ],
    theoretical: 'P(match) = 1 - 365!/((365-k)! · 365^k); ≈ 50.7% at k = 23.',
    defaultTrials: 10000,
  },
  {
    id: 'sim-gamblers-ruin',
    title: "Gambler's Ruin",
    kernelId: 'gamblers-ruin',
    description:
      'Starting with a dollars against an opponent, betting $1 per round at win probability p, what is the chance of going broke first?',
    params: [
      { key: 'start', label: 'Your starting money', min: 1, max: 20, step: 1, default: 2 },
      { key: 'total', label: 'Total money in play', min: 2, max: 40, step: 1, default: 5 },
      { key: 'p', label: 'Win probability per round', min: 0.1, max: 0.9, step: 0.05, default: 0.5 },
    ],
    theoretical: 'For a fair game (p=0.5), P(ruin) = (total − start)/total.',
    defaultTrials: 10000,
  },
]

export const paradoxes: ParadoxCaseStudy[] = [
  {
    id: 'paradox-monty-hall',
    title: 'Monty Hall',
    misconception: 'Treating the two remaining doors as 50/50, ignoring the host’s protocol.',
    narrative:
      'The host’s choice is not random — he always opens a goat door he is free to open. That leaks information, making switching win 2/3 of the time. Run the simulation to see it.',
    simId: 'sim-monty-hall',
    relatedConceptIds: ['conditional-definition', 'bayes-rule'],
  },
  {
    id: 'paradox-birthday',
    title: 'Birthday Problem',
    misconception: 'Comparing yourself to others instead of counting all pairs.',
    narrative:
      'With 23 people there are 253 pairs, so a shared birthday is more likely than not. The complement P(all distinct) makes the calculation clean.',
    simId: 'sim-birthday',
    relatedConceptIds: ['inclusion-exclusion', 'naive-definition'],
  },
  {
    id: 'paradox-gamblers-ruin',
    title: "Gambler's Ruin",
    misconception: 'Believing a fair game against a much richer opponent is safe.',
    narrative:
      'Even at fair odds, the smaller bankroll is likely to be wiped out first: P(ruin) = (total − start)/total. Against unlimited wealth, ruin is certain.',
    simId: 'sim-gamblers-ruin',
    relatedConceptIds: ['conditional-definition', 'law-of-total-probability'],
  },
]

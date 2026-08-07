/**
 * The two-loop tutor's INNER loop: a 5-rung Polya hint ladder plus the
 * worked-example fading policy for the outer loop.
 *
 * Hint ladder (Polya phases): restate -> strategy nudge -> setup/which-theorem
 * -> one worked step -> bottom-out answer. The bottom-out rung is gated behind
 * an attempt (or self-explanation) to defeat hint-gaming (VanLehn; documented
 * "bottom-out" gaming in ITS research). The UI adds a short time delay too.
 */

export type HintRung = 'restate' | 'strategy' | 'setup' | 'worked-step' | 'bottom-out'

const LADDER: HintRung[] = ['restate', 'strategy', 'setup', 'worked-step', 'bottom-out']

export type HintResult =
  | { unlocked: true; rung: HintRung }
  | { unlocked: false; reason: 'attempt-required' | 'exhausted' }

export interface Tutor {
  currentRung(): number
  revealedCount(): number
  requestHint(): HintResult
  recordAttempt(): void
}

export function makeTutor(totalRungs = 5): Tutor {
  const rungs = LADDER.slice(0, totalRungs)
  let revealed = 0
  let attempted = false

  return {
    currentRung: () => revealed,
    revealedCount: () => revealed,
    recordAttempt: () => {
      attempted = true
    },
    requestHint: (): HintResult => {
      if (revealed >= rungs.length) return { unlocked: false, reason: 'exhausted' }
      const isBottomOut = revealed === rungs.length - 1
      if (isBottomOut && !attempted) {
        return { unlocked: false, reason: 'attempt-required' }
      }
      const rung = rungs[revealed]!
      revealed += 1
      return { unlocked: true, rung }
    },
  }
}

// ---------------------------------------------------------------------------
// Worked-example fading (outer-loop policy)
// ---------------------------------------------------------------------------

export type FadingLevel = 'full' | 'completion' | 'faded' | 'solve-alone'

/**
 * Map a mastery estimate (0..1) to how much scaffolding to show. Faded up as
 * mastery rises to avoid the expertise-reversal effect (worked examples become
 * redundant/harmful for advanced learners).
 */
export function fadingLevel(mastery: number): FadingLevel {
  if (mastery < 0.35) return 'full'
  if (mastery < 0.65) return 'completion'
  if (mastery < 0.9) return 'faded'
  return 'solve-alone'
}

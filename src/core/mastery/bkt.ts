/**
 * Bayesian Knowledge Tracing (BKT) — per-concept mastery estimate.
 *
 * Classic 4-parameter BKT (Corbett & Anderson): a latent "known" probability
 * updated after each observed correct/incorrect response via Bayes' rule, then
 * advanced by the learn/transit probability. Mastery is criterion-referenced:
 * a concept counts as mastered once pLearned crosses a threshold. Per the design
 * we start with hand-tuned priors and can retune from attempt logs later.
 */

export interface BktParams {
  /** p0: prior probability the skill is already known. */
  p0: number
  /** pT: probability of learning the skill on each opportunity (transit). */
  transit: number
  /** pG: probability of a correct answer despite not knowing (guess). */
  guess: number
  /** pS: probability of an incorrect answer despite knowing (slip). */
  slip: number
  /** Mastery threshold on pLearned. */
  masteryThreshold: number
}

export const DEFAULT_BKT: BktParams = {
  p0: 0.3,
  transit: 0.15,
  guess: 0.2,
  slip: 0.1,
  masteryThreshold: 0.95,
}

export interface SkillState {
  pLearned: number
}

export function initSkill(params: BktParams = DEFAULT_BKT): SkillState {
  return { pLearned: params.p0 }
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/**
 * Update the mastery estimate given one observed response.
 * Posterior P(known | obs) via Bayes, then advance by the transit probability.
 */
export function updateSkill(
  state: SkillState,
  correct: boolean,
  params: BktParams = DEFAULT_BKT,
): SkillState {
  const p = state.pLearned
  const { guess, slip, transit } = params

  let posterior: number
  if (correct) {
    const num = p * (1 - slip)
    const den = p * (1 - slip) + (1 - p) * guess
    posterior = den === 0 ? p : num / den
  } else {
    const num = p * slip
    const den = p * slip + (1 - p) * (1 - guess)
    posterior = den === 0 ? p : num / den
  }

  // Advance: known now, or learned this opportunity.
  const advanced = posterior + (1 - posterior) * transit
  return { pLearned: clamp01(advanced) }
}

export function isMastered(state: SkillState, params: BktParams = DEFAULT_BKT): boolean {
  return state.pLearned >= params.masteryThreshold
}

/** Fraction of a unit's concept skills that are mastered (0..1). */
export function unitMastery(
  skills: readonly SkillState[],
  params: BktParams = DEFAULT_BKT,
): number {
  if (skills.length === 0) return 0
  const mastered = skills.filter((s) => isMastered(s, params)).length
  return mastered / skills.length
}

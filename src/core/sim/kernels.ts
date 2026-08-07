/**
 * Simulation kernels — pure, seeded, single-trial functions.
 *
 * Each kernel runs ONE Monte Carlo trial and returns a boolean "success"
 * outcome. The worker calls a kernel N times and streams the running empirical
 * proportion back for a live convergence plot against the theoretical value.
 * Keeping them pure (RNG injected) makes them deterministic and unit-testable
 * without spawning a worker.
 */
import type { Rng } from '../rng/rng'

/** One Monty Hall trial. Returns true if the chosen policy wins the car. */
export function montyHall(rng: Rng, switchDoor: boolean): boolean {
  const car = rng.int(0, 2)
  const firstChoice = rng.int(0, 2)
  if (!switchDoor) return firstChoice === car
  // Host opens a goat door != firstChoice and != car; player switches to the
  // remaining door. Switching wins exactly when the first choice was wrong.
  return firstChoice !== car
}

/** One birthday trial with `people` in a year of `days`. True if any share a birthday. */
export function birthdayMatch(rng: Rng, people: number, days = 365): boolean {
  if (people > days) return true // pigeonhole
  const seen = new Set<number>()
  for (let i = 0; i < people; i++) {
    const b = rng.int(0, days - 1)
    if (seen.has(b)) return true
    seen.add(b)
  }
  return false
}

/**
 * One gambler's-ruin trial. Player starts with `start`, total stake is `total`
 * (opponent has total-start), win probability per round is `p`. Returns true if
 * the player is RUINED (hits 0) before reaching `total`.
 */
export function gamblersRuin(rng: Rng, start: number, total: number, p: number): boolean {
  let fortune = start
  // Bounded loop guard; fair/biased walks on a finite interval terminate a.s.
  for (let step = 0; step < 10_000_000; step++) {
    if (fortune <= 0) return true
    if (fortune >= total) return false
    fortune += rng.bernoulli(p) ? 1 : -1
  }
  return fortune <= 0
}

/**
 * One coupon-collector trial: draw uniformly from n coupon types with
 * replacement until all n are seen; return the number of draws. Expected value
 * is n·H_n (the n-th harmonic number times n).
 */
export function couponCollector(rng: Rng, n: number): number {
  const seen = new Set<number>()
  let draws = 0
  while (seen.size < n) {
    seen.add(rng.int(0, n - 1))
    draws++
  }
  return draws
}

/**
 * One Law-of-Large-Numbers trial: average n fair-coin flips (mean 0.5) and
 * return whether the sample mean lands within `tol` of 0.5. As n grows, this is
 * true more and more often — the LLN in action.
 */
export function sampleMeanWithin(rng: Rng, n: number, tol: number): boolean {
  let sum = 0
  for (let i = 0; i < n; i++) sum += rng.bernoulli(0.5) ? 1 : 0
  return Math.abs(sum / n - 0.5) <= tol
}

/** A kernel callable from the worker: takes rng + a numeric param bag → boolean. */
export type SimKernel = (rng: Rng, params: Record<string, number>) => boolean

export const KERNELS: Record<string, SimKernel> = {
  'monty-hall': (rng, p) => montyHall(rng, (p.switch ?? 1) !== 0),
  birthday: (rng, p) => birthdayMatch(rng, p.people ?? 23, p.days ?? 365),
  'gamblers-ruin': (rng, p) => gamblersRuin(rng, p.start ?? 2, p.total ?? 5, p.p ?? 0.5),
  // Boolean framing for the convergence plot: P(collecting all n takes > threshold draws).
  'coupon-collector': (rng, p) => couponCollector(rng, p.n ?? 5) > (p.threshold ?? 11),
  // P(sample mean of n fair flips is within tol of 0.5) — rises toward 1 with n.
  lln: (rng, p) => sampleMeanWithin(rng, p.n ?? 50, p.tol ?? 0.05),
}

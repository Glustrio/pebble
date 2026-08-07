/**
 * Seedable, reproducible RNG built on pure-rand.
 *
 * Every stochastic surface in Pebble (simulations, the interleaving selector)
 * routes through this so runs are deterministic given a seed — essential for a
 * probability-teaching tool where students (and tests) must be able to
 * reproduce an exact run.
 *
 * This is a stateful convenience wrapper over pure-rand's immutable generator:
 * each call advances the internal generator.
 */
import prand from 'pure-rand'

export interface Rng {
  /** Uniform float in [0, 1). */
  float(): number
  /** Uniform integer in [lo, hi], inclusive of both bounds. */
  int(lo: number, hi: number): number
  /** True with probability p. */
  bernoulli(p: number): boolean
  /** A uniformly random element of arr. */
  pick<T>(arr: readonly T[]): T
  /** A new shuffled copy of arr (Fisher–Yates); input is not mutated. */
  shuffle<T>(arr: readonly T[]): T[]
}

export function makeRng(seed: number): Rng {
  let gen = prand.xoroshiro128plus(seed)

  const int = (lo: number, hi: number): number => {
    const [value, next] = prand.uniformIntDistribution(lo, hi, gen)
    gen = next
    return value
  }

  const float = (): number => {
    // 53-bit mantissa float in [0, 1) from two 32-bit draws.
    const hi = int(0, 0x1fffff) // 21 bits
    const lo = int(0, 0xffffffff) // 32 bits
    return (hi * 0x100000000 + lo) / 2 ** 53
  }

  return {
    float,
    int,
    bernoulli: (p: number) => float() < p,
    pick: <T>(arr: readonly T[]): T => {
      if (arr.length === 0) throw new Error('pick from empty array')
      return arr[int(0, arr.length - 1)]!
    },
    shuffle: <T>(arr: readonly T[]): T[] => {
      const out = [...arr]
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i)
        ;[out[i], out[j]] = [out[j]!, out[i]!]
      }
      return out
    },
  }
}

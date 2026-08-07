/// <reference lib="webworker" />
/**
 * Simulation worker. Runs a core sim kernel N times off the main thread, posting
 * incremental progress (running empirical proportion) so the UI plot animates
 * without freezing. Deterministic given the seed.
 */
import { makeRng } from '../core/rng/rng'
import { KERNELS } from '../core/sim/kernels'

export interface SimRequest {
  kernelId: string
  params: Record<string, number>
  trials: number
  seed: number
}

export interface SimProgress {
  done: number
  successes: number
  proportion: number
  finished: boolean
}

self.onmessage = (e: MessageEvent<SimRequest>) => {
  const { kernelId, params, trials, seed } = e.data
  const kernel = KERNELS[kernelId]
  if (!kernel) {
    self.postMessage({ done: 0, successes: 0, proportion: 0, finished: true } satisfies SimProgress)
    return
  }
  const rng = makeRng(seed)
  let successes = 0
  // Report roughly 60 progress frames regardless of trial count.
  const batch = Math.max(1, Math.floor(trials / 60))
  for (let i = 1; i <= trials; i++) {
    if (kernel(rng, params)) successes++
    if (i % batch === 0 || i === trials) {
      self.postMessage({
        done: i,
        successes,
        proportion: successes / i,
        finished: i === trials,
      } satisfies SimProgress)
    }
  }
}

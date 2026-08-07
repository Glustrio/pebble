/**
 * Practice selection: interleaving (the highest-leverage Stat 110 mechanic) and
 * due-item selection with caps.
 *
 * Interleaving (Rohrer 2006): mixing problem TYPES within a session trains the
 * skill of recognizing WHICH tool applies — exactly what Stat 110 exists to
 * teach — and beats blocked practice for transfer. We build a queue that spreads
 * topics apart as evenly as possible rather than a plain shuffle, so the student
 * rarely sees two same-topic items in a row.
 */
import type { Rng } from '../rng/rng'

export interface Selectable {
  id: string
  topic: string
  strategyTags: string[]
}

export interface InterleaveOptions {
  /** Restrict to these topics (e.g. an exam range). */
  topics?: string[]
  /** Restrict to items carrying at least one of these strategy tags. */
  strategies?: string[]
}

/**
 * Build an interleaved practice queue. Groups items by topic, shuffles within
 * and across groups (seeded), then greedily emits, always preferring an item
 * whose topic differs from the one just emitted.
 */
export function buildInterleavedQueue(
  items: readonly Selectable[],
  rng: Rng,
  opts: InterleaveOptions = {},
): Selectable[] {
  let pool = items.slice()
  if (opts.topics) {
    const set = new Set(opts.topics)
    pool = pool.filter((i) => set.has(i.topic))
  }
  if (opts.strategies) {
    const set = new Set(opts.strategies)
    pool = pool.filter((i) => i.strategyTags.some((t) => set.has(t)))
  }

  // Bucket by topic, shuffle each bucket, shuffle bucket order.
  const buckets = new Map<string, Selectable[]>()
  for (const it of rng.shuffle(pool)) {
    const arr = buckets.get(it.topic)
    if (arr) arr.push(it)
    else buckets.set(it.topic, [it])
  }

  const queues = rng.shuffle([...buckets.values()])
  const out: Selectable[] = []
  let lastTopic: string | null = null

  while (queues.some((q) => q.length > 0)) {
    // Prefer the largest non-empty bucket whose topic differs from lastTopic;
    // taking from the largest bucket keeps topics balanced to the end.
    const candidates = queues.filter((q) => q.length > 0)
    const different = candidates.filter((q) => q[0]!.topic !== lastTopic)
    const chooseFrom = different.length > 0 ? different : candidates
    chooseFrom.sort((a, b) => b.length - a.length)
    const bucket = chooseFrom[0]!
    const next = bucket.shift()!
    out.push(next)
    lastTopic = next.topic
  }

  return out
}

export interface DueCard {
  id: string
  due: Date
}

/**
 * Select cards that are due at `now`, earliest first, up to `cap`.
 */
export function selectDue<T extends DueCard>(cards: readonly T[], now: Date, cap: number): T[] {
  return cards
    .filter((c) => c.due.getTime() <= now.getTime())
    .sort((a, b) => a.due.getTime() - b.due.getTime())
    .slice(0, cap)
}

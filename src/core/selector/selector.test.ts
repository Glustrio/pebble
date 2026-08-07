import { describe, it, expect } from 'vitest'
import { buildInterleavedQueue, selectDue, type Selectable } from './selector'
import { makeRng } from '../rng/rng'

const item = (id: string, topic: string, strategy: string): Selectable => ({
  id,
  topic,
  strategyTags: [strategy],
})

describe('buildInterleavedQueue', () => {
  it('returns all items exactly once (a permutation)', () => {
    const items = [
      item('a1', 'counting', 'naive-probability'),
      item('a2', 'counting', 'naive-probability'),
      item('b1', 'bayes', 'bayes'),
      item('b2', 'bayes', 'bayes'),
      item('c1', 'expectation', 'lotus'),
    ]
    const q = buildInterleavedQueue(items, makeRng(1))
    expect(q.map((i) => i.id).sort()).toEqual(['a1', 'a2', 'b1', 'b2', 'c1'])
  })

  it('avoids back-to-back items of the same topic when alternatives exist', () => {
    const items = [
      item('a1', 'counting', 's'),
      item('a2', 'counting', 's'),
      item('a3', 'counting', 's'),
      item('b1', 'bayes', 's'),
      item('b2', 'bayes', 's'),
      item('b3', 'bayes', 's'),
    ]
    const q = buildInterleavedQueue(items, makeRng(3))
    let adjacentSameTopic = 0
    for (let i = 1; i < q.length; i++) {
      if (q[i]!.topic === q[i - 1]!.topic) adjacentSameTopic++
    }
    // Perfect alternation is possible here => zero adjacencies.
    expect(adjacentSameTopic).toBe(0)
  })

  it('is deterministic for a fixed seed', () => {
    const items = [
      item('a1', 'counting', 's'),
      item('b1', 'bayes', 's'),
      item('c1', 'expectation', 's'),
      item('a2', 'counting', 's'),
    ]
    const q1 = buildInterleavedQueue(items, makeRng(9)).map((i) => i.id)
    const q2 = buildInterleavedQueue(items, makeRng(9)).map((i) => i.id)
    expect(q1).toEqual(q2)
  })

  it('can scope to a subset of topics (exam range)', () => {
    const items = [
      item('a1', 'counting', 's'),
      item('b1', 'bayes', 's'),
      item('c1', 'markov', 's'),
    ]
    const q = buildInterleavedQueue(items, makeRng(2), { topics: ['counting', 'bayes'] })
    expect(q.map((i) => i.id).sort()).toEqual(['a1', 'b1'])
  })

  it('can filter by strategy tag', () => {
    const items = [
      item('a1', 'counting', 'bayes'),
      item('b1', 'bayes', 'lotus'),
      item('c1', 'expectation', 'bayes'),
    ]
    const q = buildInterleavedQueue(items, makeRng(2), { strategies: ['bayes'] })
    expect(q.map((i) => i.id).sort()).toEqual(['a1', 'c1'])
  })
})

describe('selectDue', () => {
  const now = new Date('2026-01-01T00:00:00Z')
  const past = new Date('2025-12-31T00:00:00Z')
  const future = new Date('2026-01-02T00:00:00Z')

  it('returns only items whose due <= now, respecting the cap', () => {
    const cards = [
      { id: 'x', due: past },
      { id: 'y', due: past },
      { id: 'z', due: future },
    ]
    const due = selectDue(cards, now, 10)
    expect(due.map((c) => c.id).sort()).toEqual(['x', 'y'])
  })

  it('honors the review cap', () => {
    const cards = Array.from({ length: 5 }, (_, i) => ({ id: `c${i}`, due: past }))
    expect(selectDue(cards, now, 3)).toHaveLength(3)
  })
})

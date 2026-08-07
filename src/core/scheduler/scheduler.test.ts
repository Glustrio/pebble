import { describe, it, expect } from 'vitest'
import { makeScheduler, newCard, type Rating } from './scheduler'

const T0 = new Date('2026-01-01T00:00:00Z')

describe('newCard', () => {
  it('creates a card in the New state that is due immediately', () => {
    const c = newCard(T0)
    expect(c.state).toBe('New')
    expect(c.reps).toBe(0)
    expect(c.lapses).toBe(0)
    expect(c.due.getTime()).toBeLessThanOrEqual(T0.getTime())
  })
})

describe('scheduler.review', () => {
  const sched = makeScheduler({ requestRetention: 0.9 })

  it('advances a New card and increments reps on Good', () => {
    const c = newCard(T0)
    const { card, log } = sched.review(c, 'Good', T0)
    expect(card.reps).toBe(1)
    expect(card.due.getTime()).toBeGreaterThan(T0.getTime())
    expect(log.rating).toBe('Good')
  })

  it('schedules Easy farther out than Good', () => {
    const c = newCard(T0)
    const good = sched.review(c, 'Good', T0).card
    const easy = sched.review(c, 'Easy', T0).card
    expect(easy.due.getTime()).toBeGreaterThanOrEqual(good.due.getTime())
  })

  it('counts a lapse when a Review-state card is rated Again', () => {
    let c = newCard(T0)
    // graduate the card through a couple of Good reviews first
    c = sched.review(c, 'Good', T0).card
    c = sched.review(c, 'Good', c.due).card
    const before = c.lapses
    const after = sched.review(c, 'Again', c.due).card
    expect(after.lapses).toBeGreaterThanOrEqual(before)
    expect(after.lapses).toBe(before + 1)
  })

  it('is deterministic when fuzz is disabled', () => {
    const c = newCard(T0)
    const a = sched.review(c, 'Good', T0).card
    const b = sched.review(c, 'Good', T0).card
    expect(a.due.getTime()).toBe(b.due.getTime())
    expect(a.stability).toBe(b.stability)
  })

  it('respects a lower desired retention with longer intervals', () => {
    const strict = makeScheduler({ requestRetention: 0.97 })
    const relaxed = makeScheduler({ requestRetention: 0.8 })
    const c = newCard(T0)
    const strictNext = strict.review(c, 'Good', T0).card.due.getTime()
    const relaxedNext = relaxed.review(c, 'Good', T0).card.due.getTime()
    // Lower desired retention tolerates more forgetting => longer interval.
    expect(relaxedNext).toBeGreaterThanOrEqual(strictNext)
  })
})

describe('due selection helper', () => {
  it('isDue is true when due <= now', () => {
    const sched = makeScheduler({ requestRetention: 0.9 })
    const c = newCard(T0)
    expect(sched.isDue(c, T0)).toBe(true)
    const later = sched.review(c, 'Good', T0).card
    expect(sched.isDue(later, T0)).toBe(false)
  })
})

export type { Rating }

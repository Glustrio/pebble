import { describe, it, expect, beforeEach } from 'vitest'
import { PebbleDb } from './db'
import { makeRepo } from './repo'
import { newCard } from '../core/scheduler/scheduler'
import type { Unit } from '../core/types'

let dbCounter = 0
function freshRepo() {
  // Unique DB name per test to isolate state under fake-indexeddb.
  const db = new PebbleDb(`pebble-test-${dbCounter++}`)
  return { db, repo: makeRepo(db) }
}

const T0 = new Date('2026-01-01T00:00:00Z')

describe('card persistence', () => {
  it('round-trips a card with Date fields intact', async () => {
    const { repo } = freshRepo()
    const card = newCard(T0)
    await repo.putCard('concept-1', 'concept', card)
    const loaded = await repo.getCard('concept-1')
    expect(loaded).not.toBeNull()
    expect(loaded!.due.getTime()).toBe(card.due.getTime())
    expect(loaded!.state).toBe(card.state)
    expect(loaded!.due instanceof Date).toBe(true)
  })

  it('returns null for a missing card', async () => {
    const { repo } = freshRepo()
    expect(await repo.getCard('nope')).toBeNull()
  })
})

describe('due-card queries', () => {
  beforeEach(() => {})

  it('returns only cards due at or before now', async () => {
    const { repo } = freshRepo()
    const past = { ...newCard(T0), due: new Date('2025-12-01T00:00:00Z') }
    const future = { ...newCard(T0), due: new Date('2026-06-01T00:00:00Z') }
    await repo.putCard('due-1', 'concept', past)
    await repo.putCard('due-2', 'concept', future)
    const due = await repo.dueCards(T0, 50)
    expect(due.map((c) => c.itemId)).toEqual(['due-1'])
  })

  it('excludes suspended (leech) cards from due', async () => {
    const { repo } = freshRepo()
    const past = { ...newCard(T0), due: new Date('2025-12-01T00:00:00Z') }
    await repo.putCard('leech', 'concept', past)
    await repo.suspendCard('leech')
    const due = await repo.dueCards(T0, 50)
    expect(due.find((c) => c.itemId === 'leech')).toBeUndefined()
  })
})

describe('content bank loading', () => {
  it('replaces content-bank tables from a bank object', async () => {
    const { repo } = freshRepo()
    const units: Unit[] = [
      { id: 'u1', number: 1, title: 'Counting', chapterRef: 'B&H Ch. 1', summary: '', prereqUnitIds: [] },
    ]
    await repo.loadContentBank({ units })
    const got = await repo.allUnits()
    expect(got).toHaveLength(1)
    expect(got[0]!.title).toBe('Counting')
  })
})

describe('export / import round-trip', () => {
  it('exports user state to JSON and re-imports it identically', async () => {
    const { repo } = freshRepo()
    await repo.putCard('c1', 'concept', newCard(T0))
    await repo.appendLog({ itemId: 'c1', rating: 'Good', state: 'Learning', scheduled_days: 0, review: T0.toISOString() })
    await repo.putSkill('concept-x', 0.42)

    const blob = await repo.exportUserState()
    const parsed = JSON.parse(blob)
    expect(parsed.cards).toHaveLength(1)
    expect(parsed.skills[0].pLearned).toBeCloseTo(0.42, 6)

    // fresh DB, import
    const { repo: repo2 } = freshRepo()
    await repo2.importUserState(blob)
    expect(await repo2.getCard('c1')).not.toBeNull()
    const skills = await repo2.allSkills()
    expect(skills.find((s) => s.conceptId === 'concept-x')!.pLearned).toBeCloseTo(0.42, 6)
  })

  it('import replaces existing user state', async () => {
    const { repo } = freshRepo()
    await repo.putCard('old', 'concept', newCard(T0))
    const empty = JSON.stringify({ cards: [], logs: [], skills: [], attempts: [], prefs: [] })
    await repo.importUserState(empty)
    expect(await repo.getCard('old')).toBeNull()
  })
})

describe('prefs', () => {
  it('stores and reads a preference value', async () => {
    const { repo } = freshRepo()
    await repo.setPref('desiredRetention', 0.85)
    expect(await repo.getPref('desiredRetention')).toBe(0.85)
  })

  it('returns a fallback for a missing pref', async () => {
    const { repo } = freshRepo()
    expect(await repo.getPref('missing', 0.9)).toBe(0.9)
  })
})

/**
 * Repository — the typed boundary over Dexie.
 *
 * Rehydrates ISO date strings to Date for cards/logs, keeps the content bank and
 * user state separate, and provides the JSON export/import that is the user's
 * only real backup (IndexedDB can be evicted under storage pressure).
 */
import type { PebbleDb, StoredCard, StoredLog, StoredSkill, StoredAttempt } from './db'
import { USER_TABLES } from './db'
import type { PebbleCard } from '../core/scheduler/scheduler'
import type {
  Unit,
  ConceptAtom,
  Distribution,
  DistributionEdge,
  Problem,
  SimulationMeta,
  ParadoxCaseStudy,
  ItemType,
} from '../core/types'

export interface ContentBank {
  units?: Unit[]
  concepts?: ConceptAtom[]
  distributions?: Distribution[]
  edges?: DistributionEdge[]
  problems?: Problem[]
  sims?: SimulationMeta[]
  paradoxes?: ParadoxCaseStudy[]
}

function toStored(itemId: string, itemType: ItemType, c: PebbleCard): StoredCard {
  return {
    itemId,
    itemType,
    due: c.due.toISOString(),
    stability: c.stability,
    difficulty: c.difficulty,
    scheduled_days: c.scheduled_days,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review?.toISOString(),
    learning_steps: c.learning_steps,
  }
}

function fromStored(s: StoredCard): PebbleCard {
  return {
    due: new Date(s.due),
    stability: s.stability,
    difficulty: s.difficulty,
    scheduled_days: s.scheduled_days,
    reps: s.reps,
    lapses: s.lapses,
    state: s.state,
    last_review: s.last_review ? new Date(s.last_review) : undefined,
    learning_steps: s.learning_steps,
  }
}

export interface Repo {
  // cards
  putCard(itemId: string, itemType: ItemType, card: PebbleCard): Promise<void>
  getCard(itemId: string): Promise<PebbleCard | null>
  dueCards(now: Date, cap: number): Promise<StoredCard[]>
  suspendCard(itemId: string): Promise<void>
  // logs / skills / attempts
  appendLog(log: StoredLog): Promise<void>
  putSkill(conceptId: string, pLearned: number): Promise<void>
  allSkills(): Promise<StoredSkill[]>
  appendAttempt(a: StoredAttempt): Promise<void>
  // prefs
  setPref(key: string, value: unknown): Promise<void>
  getPref<T>(key: string, fallback?: T): Promise<T | undefined>
  // content bank
  loadContentBank(bank: ContentBank): Promise<void>
  allUnits(): Promise<Unit[]>
  allProblems(): Promise<Problem[]>
  allDistributions(): Promise<Distribution[]>
  allEdges(): Promise<DistributionEdge[]>
  allSims(): Promise<SimulationMeta[]>
  allParadoxes(): Promise<ParadoxCaseStudy[]>
  conceptsForUnit(unitId: string): Promise<ConceptAtom[]>
  // portability
  exportUserState(): Promise<string>
  importUserState(json: string): Promise<void>
}

export function makeRepo(db: PebbleDb): Repo {
  return {
    async putCard(itemId, itemType, card) {
      await db.cards.put(toStored(itemId, itemType, card))
    },
    async getCard(itemId) {
      const s = await db.cards.get(itemId)
      return s ? fromStored(s) : null
    },
    async dueCards(now, cap) {
      const rows = await db.cards.where('due').belowOrEqual(now.toISOString()).toArray()
      return rows
        .filter((c) => !c.suspended)
        .sort((a, b) => a.due.localeCompare(b.due))
        .slice(0, cap)
    },
    async suspendCard(itemId) {
      await db.cards.update(itemId, { suspended: true })
    },

    async appendLog(log) {
      await db.logs.add(log)
    },
    async putSkill(conceptId, pLearned) {
      await db.skills.put({ conceptId, pLearned })
    },
    async allSkills() {
      return db.skills.toArray()
    },
    async appendAttempt(a) {
      await db.attempts.add(a)
    },

    async setPref(key, value) {
      await db.prefs.put({ key, value })
    },
    async getPref<T>(key: string, fallback?: T): Promise<T | undefined> {
      const row = await db.prefs.get(key)
      return row ? (row.value as T) : fallback
    },

    async loadContentBank(bank) {
      await db.transaction(
        'rw',
        [db.units, db.concepts, db.distributions, db.edges, db.problems, db.sims, db.paradoxes],
        async () => {
          if (bank.units) {
            await db.units.clear()
            await db.units.bulkPut(bank.units)
          }
          if (bank.concepts) {
            await db.concepts.clear()
            await db.concepts.bulkPut(bank.concepts)
          }
          if (bank.distributions) {
            await db.distributions.clear()
            await db.distributions.bulkPut(bank.distributions)
          }
          if (bank.edges) {
            await db.edges.clear()
            await db.edges.bulkPut(bank.edges)
          }
          if (bank.problems) {
            await db.problems.clear()
            await db.problems.bulkPut(bank.problems)
          }
          if (bank.sims) {
            await db.sims.clear()
            await db.sims.bulkPut(bank.sims)
          }
          if (bank.paradoxes) {
            await db.paradoxes.clear()
            await db.paradoxes.bulkPut(bank.paradoxes)
          }
        },
      )
    },
    async allUnits() {
      return (await db.units.toArray()).sort((a, b) => a.number - b.number)
    },
    async allProblems() {
      return db.problems.toArray()
    },
    async allDistributions() {
      return db.distributions.toArray()
    },
    async allEdges() {
      return db.edges.toArray()
    },
    async allSims() {
      return db.sims.toArray()
    },
    async allParadoxes() {
      return db.paradoxes.toArray()
    },
    async conceptsForUnit(unitId) {
      return db.concepts.where('unitId').equals(unitId).toArray()
    },

    async exportUserState() {
      const [cards, logs, skills, attempts, prefs] = await Promise.all([
        db.cards.toArray(),
        db.logs.toArray(),
        db.skills.toArray(),
        db.attempts.toArray(),
        db.prefs.toArray(),
      ])
      return JSON.stringify({ version: 1, cards, logs, skills, attempts, prefs })
    },
    async importUserState(json) {
      const data = JSON.parse(json) as Record<string, unknown[]>
      await db.transaction('rw', [db.cards, db.logs, db.skills, db.attempts, db.prefs], async () => {
        for (const t of USER_TABLES) {
          await db.table(t).clear()
          const rows = data[t]
          if (Array.isArray(rows) && rows.length > 0) await db.table(t).bulkAdd(rows)
        }
      })
    },
  }
}

/**
 * Dexie/IndexedDB schema.
 *
 * Two concerns kept separate on purpose (per the design):
 *  - the STATIC content bank (units, concepts, distributions, edges, problems,
 *    sims) — shipped read-only and reloaded from JSON on each app start;
 *  - the WRITABLE per-user state (cards, logs, skills, attempts, prefs) — the
 *    only thing that needs backing up (JSON export/import).
 *
 * Card/log dates are stored as ISO strings for portability and are rehydrated to
 * Date at the repo boundary.
 */
import Dexie, { type Table } from 'dexie'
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
import type { CardState, Rating } from '../core/scheduler/scheduler'

/** Stored FSRS card (dates as ISO strings). One per reviewable item. */
export interface StoredCard {
  itemId: string
  itemType: ItemType
  due: string
  stability: number
  difficulty: number
  scheduled_days: number
  reps: number
  lapses: number
  state: CardState
  last_review?: string
  learning_steps: number
  /** True when suspended as a leech. */
  suspended?: boolean
}

export interface StoredLog {
  id?: number
  itemId: string
  rating: Rating
  state: CardState
  scheduled_days: number
  review: string
}

export interface StoredSkill {
  conceptId: string
  pLearned: number
}

export interface StoredAttempt {
  id?: number
  problemId: string
  correct: boolean
  chosenMisconception?: string
  hintsUsed: number
  at: string
}

export interface StoredPref {
  key: string
  value: unknown
}

export class PebbleDb extends Dexie {
  // content bank
  units!: Table<Unit, string>
  concepts!: Table<ConceptAtom, string>
  distributions!: Table<Distribution, string>
  edges!: Table<DistributionEdge, string>
  problems!: Table<Problem, string>
  sims!: Table<SimulationMeta, string>
  paradoxes!: Table<ParadoxCaseStudy, string>
  // per-user state
  cards!: Table<StoredCard, string>
  logs!: Table<StoredLog, number>
  skills!: Table<StoredSkill, string>
  attempts!: Table<StoredAttempt, number>
  prefs!: Table<StoredPref, string>

  constructor(name = 'pebble') {
    super(name)
    this.version(1).stores({
      units: 'id, number',
      concepts: 'id, unitId',
      distributions: 'id, unitId, kind',
      edges: 'id, from, to, type',
      problems: 'id, unitId, difficulty',
      sims: 'id, kernelId',
      paradoxes: 'id, simId',
      cards: 'itemId, itemType, due, state, suspended',
      logs: '++id, itemId, review',
      skills: 'conceptId',
      attempts: '++id, problemId, at',
      prefs: 'key',
    })
  }
}

/** The per-user tables that get backed up by export/import. */
export const USER_TABLES = ['cards', 'logs', 'skills', 'attempts', 'prefs'] as const

/** The static content-bank tables. */
export const CONTENT_TABLES = [
  'units',
  'concepts',
  'distributions',
  'edges',
  'problems',
  'sims',
  'paradoxes',
] as const

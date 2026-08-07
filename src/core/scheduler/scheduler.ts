/**
 * Spaced-repetition scheduler — a thin, string-typed wrapper over ts-fsrs (FSRS).
 *
 * We expose Pebble-native string ratings/states so the rest of the app never
 * touches ts-fsrs enum integers, and we keep fuzz OFF by default so scheduling is
 * deterministic and unit-testable. The single user-facing knob is desired
 * retention (default 0.90), per the design.
 */
import {
  fsrs,
  generatorParameters,
  createEmptyCard,
  Rating as FsrsRating,
  State as FsrsState,
  type Card as FsrsCard,
  type Grade,
} from 'ts-fsrs'

export type Rating = 'Again' | 'Hard' | 'Good' | 'Easy'
export type CardState = 'New' | 'Learning' | 'Review' | 'Relearning'

/** Pebble's serializable card (dates as Date; store as ISO in Dexie). */
export interface PebbleCard {
  due: Date
  stability: number
  difficulty: number
  scheduled_days: number
  reps: number
  lapses: number
  state: CardState
  last_review?: Date
  /** FSRS learning-step counter; must round-trip or cards never graduate. */
  learning_steps: number
}

export interface ReviewLogEntry {
  rating: Rating
  state: CardState
  /** Interval scheduled at this review, in days. */
  scheduled_days: number
  review: Date
}

export interface SchedulerOptions {
  /** Desired retention in (0,1); default 0.9. */
  requestRetention?: number
  /** Cap on interval length in days. */
  maximumInterval?: number
  /** Enable stochastic fuzz (off by default for determinism). */
  enableFuzz?: boolean
}

const RATING_TO_FSRS: Record<Rating, Grade> = {
  Again: FsrsRating.Again,
  Hard: FsrsRating.Hard,
  Good: FsrsRating.Good,
  Easy: FsrsRating.Easy,
}

const STATE_FROM_FSRS: Record<number, CardState> = {
  [FsrsState.New]: 'New',
  [FsrsState.Learning]: 'Learning',
  [FsrsState.Review]: 'Review',
  [FsrsState.Relearning]: 'Relearning',
}

function toPebble(card: FsrsCard): PebbleCard {
  return {
    due: card.due,
    stability: card.stability,
    difficulty: card.difficulty,
    scheduled_days: card.scheduled_days,
    reps: card.reps,
    lapses: card.lapses,
    state: STATE_FROM_FSRS[card.state] ?? 'New',
    last_review: card.last_review,
    learning_steps: card.learning_steps ?? 0,
  }
}

const STATE_TO_FSRS: Record<CardState, FsrsState> = {
  New: FsrsState.New,
  Learning: FsrsState.Learning,
  Review: FsrsState.Review,
  Relearning: FsrsState.Relearning,
}

function toFsrs(card: PebbleCard): FsrsCard {
  return {
    due: card.due,
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: 0,
    scheduled_days: card.scheduled_days,
    reps: card.reps,
    lapses: card.lapses,
    state: STATE_TO_FSRS[card.state],
    last_review: card.last_review,
    learning_steps: card.learning_steps,
  } as FsrsCard
}

export function newCard(now: Date): PebbleCard {
  return toPebble(createEmptyCard(now))
}

export interface Scheduler {
  review(card: PebbleCard, rating: Rating, now: Date): { card: PebbleCard; log: ReviewLogEntry }
  isDue(card: PebbleCard, now: Date): boolean
}

export function makeScheduler(options: SchedulerOptions = {}): Scheduler {
  const params = generatorParameters({
    request_retention: options.requestRetention ?? 0.9,
    maximum_interval: options.maximumInterval ?? 36500,
    enable_fuzz: options.enableFuzz ?? false,
  })
  const f = fsrs(params)

  return {
    review(card, rating, now) {
      const { card: nextFsrs, log } = f.next(toFsrs(card), now, RATING_TO_FSRS[rating])
      const next = toPebble(nextFsrs)
      return {
        card: next,
        log: {
          rating,
          state: next.state,
          scheduled_days: next.scheduled_days,
          review: log.review,
        },
      }
    },
    isDue(card, now) {
      return card.due.getTime() <= now.getTime()
    },
  }
}

/**
 * A study-session hook shared by Review and Practice.
 *
 * Review mode: pulls DUE cards (FSRS) for the given item ids.
 * Practice mode: builds an INTERLEAVED queue over the selected problems.
 * On each answer it grades (lazy math.js), records an attempt + BKT update, and
 * reschedules the card via FSRS from the self-rating.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useStore } from '../app/store'
import type { Problem } from '../core/types'
import type { Rating } from '../core/scheduler/scheduler'
import { newCard } from '../core/scheduler/scheduler'
import { buildInterleavedQueue } from '../core/selector/selector'
import { makeRng } from '../core/rng/rng'
import { updateSkill, initSkill } from '../core/mastery/bkt'
import { isLeech } from '../core/scheduler/leech'
import { gradeAnswer } from './grade-lazy'
import type { GradeResult } from '../core/grading/grade'

export interface SessionState {
  current: Problem | null
  index: number
  total: number
  lastResult: GradeResult | null
  answered: boolean
  /** Mastery estimate (0..1) for the current problem's unit; drives fading. */
  mastery: number
  /** Item id just auto-suspended as a leech, if any (for a UI notice). */
  leechFlag: string | null
  submit(input: string): Promise<GradeResult>
  rate(rating: Rating): Promise<void>
  reveal(): void
  revealed: boolean
}

export function useProblemSession(problems: Problem[], seed = 1): SessionState {
  const { repo, scheduler } = useStore()
  const queue = useMemo(
    () => buildInterleavedQueue(problems.map(toSelectable), makeRng(seed)).map((s) => byId(problems, s.id)),
    [problems, seed],
  )
  const [index, setIndex] = useState(0)
  const [lastResult, setLastResult] = useState<GradeResult | null>(null)
  const [answered, setAnswered] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [mastery, setMastery] = useState(0)
  const [leechFlag, setLeechFlag] = useState<string | null>(null)

  const current = queue[index] ?? null

  // Load the current unit's mastery when the problem changes.
  useEffect(() => {
    let cancelled = false
    if (!current) return
    void repo.allSkills().then((skills) => {
      if (cancelled) return
      setMastery(skills.find((s) => s.conceptId === current.unitId)?.pLearned ?? 0)
    })
    return () => {
      cancelled = true
    }
  }, [current, repo])

  const submit = useCallback(
    async (input: string): Promise<GradeResult> => {
      if (!current) return { correct: false }
      const result = await gradeAnswer(input, current.answer)
      setLastResult(result)
      setAnswered(true)
      // Record attempt + BKT update for the primary concept (unit as proxy key).
      await repo.appendAttempt({
        problemId: current.id,
        correct: result.correct,
        chosenMisconception: result.misconception,
        hintsUsed: 0,
        at: new Date().toISOString(),
      })
      const skillId = current.unitId
      const skills = await repo.allSkills()
      const prior = skills.find((s) => s.conceptId === skillId)?.pLearned ?? initSkill().pLearned
      const updated = updateSkill({ pLearned: prior }, result.correct)
      await repo.putSkill(skillId, updated.pLearned)
      return result
    },
    [current, repo],
  )

  const rate = useCallback(
    async (rating: Rating) => {
      if (current) {
        const existing = (await repo.getCard(current.id)) ?? newCard(new Date())
        const { card, log } = scheduler.review(existing, rating, new Date())
        await repo.putCard(current.id, 'problem', card)
        await repo.appendLog({
          itemId: current.id,
          rating: log.rating,
          state: log.state,
          scheduled_days: log.scheduled_days,
          review: log.review.toISOString(),
        })
        // Auto-suspend leeches (repeatedly failed cards) and flag for the user.
        if (isLeech(card.lapses)) {
          await repo.suspendCard(current.id)
          setLeechFlag(current.id)
        }
      }
      setIndex((i) => i + 1)
      setLastResult(null)
      setAnswered(false)
      setRevealed(false)
      setLeechFlag(null)
    },
    [current, repo, scheduler],
  )

  return {
    current,
    index,
    total: queue.length,
    lastResult,
    answered,
    mastery,
    leechFlag,
    submit,
    rate,
    reveal: () => setRevealed(true),
    revealed,
  }
}

function toSelectable(p: Problem) {
  return { id: p.id, topic: p.unitId, strategyTags: p.strategyTags }
}
function byId(problems: Problem[], id: string): Problem {
  return problems.find((p) => p.id === id)!
}

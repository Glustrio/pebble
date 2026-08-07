/**
 * The active-recall problem card: produce an answer BEFORE any reveal, then show
 * full worked feedback and collect an FSRS self-rating. Adapts its input to the
 * problem's answer spec (numeric/expression via mathfield, MC, which-distribution,
 * self-graded proof).
 */
import { lazy, Suspense, useState } from 'react'
import type { Problem } from '../core/types'
import type { Rating } from '../core/scheduler/scheduler'
import type { GradeResult } from '../core/grading/grade'
import { fadingLevel } from '../core/tutor/tutor'
import { Math, RichText } from './math/Math'
import { HintLadder } from './tutor/HintLadder'

const MathInput = lazy(() => import('./math/MathInput').then((m) => ({ default: m.MathInput })))

interface Props {
  problem: Problem
  answered: boolean
  lastResult: GradeResult | null
  onSubmit: (input: string) => void
  onRate: (rating: Rating) => void
  /** Current mastery estimate for this unit (0..1), drives worked-example fading. */
  mastery?: number
  /** True if this item was just auto-suspended as a leech. */
  leeched?: boolean
}

const RATINGS: Rating[] = ['Again', 'Hard', 'Good', 'Easy']

export function ProblemCard({ problem, answered, lastResult, onSubmit, onRate, mastery = 0, leeched = false }: Props) {
  const [text, setText] = useState('')
  const [choice, setChoice] = useState<string | null>(null)
  const [attemptTouched, setAttemptTouched] = useState(false)

  const a = problem.answer
  const fade = fadingLevel(mastery)

  return (
    <div className="card problem-card">
      <div className="problem-meta">
        <span className="pill">{problem.sectionRef}</span>
        {problem.strategyTags.map((t) => (
          <span key={t} className="pill pill-strategy">
            {t}
          </span>
        ))}
        <span className={`pill pill-${problem.difficulty}`}>{problem.difficulty}</span>
      </div>

      <div className="problem-statement">
        <RichText text={problem.statement} />
      </div>

      {!answered && (
        <div className="answer-area">
          {(a.kind === 'numeric' || a.kind === 'expression') && (
            <Suspense fallback={<input className="text-input" placeholder="loading math input…" />}>
              <MathInput
                value=""
                onChange={(_latex, ascii) => {
                  setText(ascii)
                  setAttemptTouched(true)
                }}
                placeholder="your answer"
              />
            </Suspense>
          )}
          {a.kind === 'multiple-choice' && (
            <div className="choices">
              {a.options.map((o) => (
                <label key={o.id} className={choice === o.id ? 'choice selected' : 'choice'}>
                  <input type="radio" name="mc" checked={choice === o.id} onChange={() => setChoice(o.id)} />
                  <Math tex={stripDollars(o.label)} />
                </label>
              ))}
            </div>
          )}
          {a.kind === 'which-distribution' && (
            <input
              className="text-input"
              placeholder="distribution id, e.g. binomial"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          )}
          {a.kind === 'self-graded-proof' && (
            <p className="hint-text">Write your story proof, then reveal the model answer and self-rate.</p>
          )}

          <button
            className="btn primary"
            onClick={() => onSubmit(a.kind === 'multiple-choice' ? (choice ?? '') : text)}
          >
            {a.kind === 'self-graded-proof' ? 'Reveal model answer' : 'Check answer'}
          </button>

          <HintLadder problem={problem} attempted={attemptTouched || choice !== null} />
        </div>
      )}

      {answered && (
        <div className="feedback">
          {a.kind !== 'self-graded-proof' && (
            <p className={lastResult?.correct ? 'verdict correct' : 'verdict wrong'}>
              {lastResult?.correct ? '✓ Correct' : lastResult?.parseError ? "Couldn't parse that" : '✗ Not quite'}
              {lastResult?.misconception && (
                <span className="misconception"> — looks like: {lastResult.misconception}</span>
              )}
            </p>
          )}

          <details open={fade === 'full' || fade === 'completion'} className="worked">
            <summary>
              Worked solution{' '}
              {fade !== 'full' && <span className="fade-note">({fade} — scaffolding faded as you improve)</span>}
            </summary>
            <ol className="steps">
              {problem.steps.map((s, i) => {
                // Backward fading: at higher mastery, later steps are hidden first.
                const total = problem.steps.length
                const hideExpr =
                  (fade === 'faded' && i >= total - 1) || fade === 'solve-alone'
                return (
                  <li key={i}>
                    <div className="step-prompt">{s.prompt}</div>
                    {hideExpr ? (
                      <details className="faded-step">
                        <summary>Show this step</summary>
                        <div className="step-expr">
                          <Math tex={s.expression} display />
                        </div>
                      </details>
                    ) : (
                      <div className="step-expr">
                        <Math tex={s.expression} display />
                      </div>
                    )}
                    <div className="step-just">{s.justification}</div>
                  </li>
                )
              })}
            </ol>
            {a.kind === 'self-graded-proof' && (
              <div className="model-answer">
                <strong>Model answer:</strong>
                <RichText text={a.modelAnswer} />
                <ul className="rubric">
                  {a.rubric.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </details>

          {leeched && (
            <p className="leech-notice">
              ⚠️ You've missed this several times — it's now a “leech” and has been suspended from
              review. Consider splitting it into smaller cards or revisiting the underlying concept in
              Learn.
            </p>
          )}

          <div className="rating-row">
            <span className="rating-label">How well did you know it?</span>
            {RATINGS.map((r) => (
              <button key={r} className={`btn rate rate-${r.toLowerCase()}`} onClick={() => onRate(r)}>
                {r}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function stripDollars(s: string): string {
  return s.replace(/\$/g, '')
}

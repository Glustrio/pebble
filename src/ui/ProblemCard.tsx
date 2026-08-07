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
import { Math, RichText } from './math/Math'

const MathInput = lazy(() => import('./math/MathInput').then((m) => ({ default: m.MathInput })))

interface Props {
  problem: Problem
  answered: boolean
  lastResult: GradeResult | null
  onSubmit: (input: string) => void
  onRate: (rating: Rating) => void
}

const RATINGS: Rating[] = ['Again', 'Hard', 'Good', 'Easy']

export function ProblemCard({ problem, answered, lastResult, onSubmit, onRate }: Props) {
  const [text, setText] = useState('')
  const [choice, setChoice] = useState<string | null>(null)

  const a = problem.answer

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
              <MathInput value="" onChange={(_latex, ascii) => setText(ascii)} placeholder="your answer" />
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

          <details open className="worked">
            <summary>Worked solution</summary>
            <ol className="steps">
              {problem.steps.map((s, i) => (
                <li key={i}>
                  <div className="step-prompt">{s.prompt}</div>
                  <div className="step-expr">
                    <Math tex={s.expression} display />
                  </div>
                  <div className="step-just">{s.justification}</div>
                </li>
              ))}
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

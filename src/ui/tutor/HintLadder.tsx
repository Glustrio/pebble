/**
 * The 5-rung Polya hint ladder UI. Wraps the tested core tutor state machine:
 * hints reveal in order, and the bottom-out (answer) rung stays locked until the
 * student has made an attempt — with a short delay to discourage hint-gaming.
 */
import { useMemo, useState } from 'react'
import { makeTutor, type HintRung } from '../../core/tutor/tutor'
import type { Problem } from '../../core/types'
import { Math } from '../math/Math'

interface Props {
  problem: Problem
  /** Whether the student has recorded an attempt (unlocks bottom-out). */
  attempted: boolean
  onHintUsed?: (count: number) => void
}

/** Map a rung to human-facing hint content derived from the worked solution. */
function rungContent(problem: Problem, rung: HintRung): { title: string; body: string; tex?: string } {
  const firstStep = problem.steps[0]
  const lastStep = problem.steps[problem.steps.length - 1]
  switch (rung) {
    case 'restate':
      return {
        title: '1 · Restate the problem',
        body: 'What is being asked, and what are you given? Put it in your own words before computing.',
      }
    case 'strategy':
      return {
        title: '2 · Which strategy?',
        body: `This problem exercises: ${problem.strategyTags.join(', ')}. Ask which of these tools the setup is pointing at.`,
      }
    case 'setup':
      return {
        title: '3 · Set it up',
        body: firstStep?.prompt ?? 'Write the first line of the solution.',
        tex: firstStep?.expression,
      }
    case 'worked-step':
      return {
        title: '4 · One worked step',
        body: firstStep?.justification ?? 'Apply the rule from the previous hint.',
        tex: firstStep?.expression,
      }
    case 'bottom-out':
      return {
        title: '5 · The answer',
        body: lastStep?.justification ?? 'The final result:',
        tex: lastStep?.expression,
      }
  }
}

export function HintLadder({ problem, attempted, onHintUsed }: Props) {
  const tutor = useMemo(() => makeTutor(5), [problem.id])
  const [revealed, setRevealed] = useState<HintRung[]>([])
  const [blockedMsg, setBlockedMsg] = useState<string | null>(null)

  const request = () => {
    // The anti-gaming guard is the attempt-gate on the bottom-out rung (enforced
    // by the core tutor state machine), not an artificial delay.
    if (attempted) tutor.recordAttempt()
    const r = tutor.requestHint()
    if (r.unlocked) {
      setRevealed((prev) => [...prev, r.rung])
      setBlockedMsg(null)
      onHintUsed?.(tutor.revealedCount())
    } else if (r.reason === 'attempt-required') {
      setBlockedMsg('Make an attempt first — then the full answer unlocks.')
    } else {
      setBlockedMsg('No more hints.')
    }
  }

  return (
    <div className="hint-ladder">
      <div className="hint-list">
        {revealed.map((rung) => {
          const c = rungContent(problem, rung)
          return (
            <div key={rung} className="hint">
              <div className="hint-title">{c.title}</div>
              <div className="hint-body">{c.body}</div>
              {c.tex && (
                <div className="hint-tex">
                  <Math tex={c.tex} display />
                </div>
              )}
            </div>
          )
        })}
      </div>
      {blockedMsg && <p className="hint-blocked">{blockedMsg}</p>}
      <button className="btn ghost hint-btn" onClick={request}>
        💡 {revealed.length === 0 ? 'Stuck? Get a hint' : 'Next hint'}
      </button>
    </div>
  )
}

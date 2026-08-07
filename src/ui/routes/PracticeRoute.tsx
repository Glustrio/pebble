import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../../app/store'
import type { Problem, StrategyTag } from '../../core/types'
import { useProblemSession } from '../useProblemSession'
import { ProblemCard } from '../ProblemCard'

export function PracticeRoute() {
  const { repo } = useStore()
  const [all, setAll] = useState<Problem[]>([])
  const [unitFilter, setUnitFilter] = useState<string>('all')
  const [strategyFilter, setStrategyFilter] = useState<string>('all')
  const [started, setStarted] = useState(false)

  useEffect(() => {
    void repo.allProblems().then(setAll)
  }, [repo])

  const units = useMemo(() => Array.from(new Set(all.map((p) => p.unitId))).sort(), [all])
  const strategies = useMemo(
    () => Array.from(new Set(all.flatMap((p) => p.strategyTags))).sort(),
    [all],
  )

  const selected = useMemo(
    () =>
      all.filter(
        (p) =>
          (unitFilter === 'all' || p.unitId === unitFilter) &&
          (strategyFilter === 'all' || p.strategyTags.includes(strategyFilter as StrategyTag)),
      ),
    [all, unitFilter, strategyFilter],
  )

  if (!started) {
    return (
      <div className="practice-setup card">
        <h2>Interleaved practice</h2>
        <p className="hint-text">
          Mixing topics trains the hardest Stat 110 skill — recognizing <em>which</em> tool a problem
          calls for. Optionally scope to a unit or a strategy, then go.
        </p>
        <div className="filters">
          <label>
            Unit
            <select value={unitFilter} onChange={(e) => setUnitFilter(e.target.value)}>
              <option value="all">All units</option>
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </label>
          <label>
            Strategy
            <select value={strategyFilter} onChange={(e) => setStrategyFilter(e.target.value)}>
              <option value="all">All strategies</option>
              {strategies.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p>{selected.length} problems selected.</p>
        <button className="btn primary" disabled={selected.length === 0} onClick={() => setStarted(true)}>
          Start practicing
        </button>
      </div>
    )
  }

  return <Session problems={selected} onExit={() => setStarted(false)} />
}

function Session({ problems, onExit }: { problems: Problem[]; onExit: () => void }) {
  const session = useProblemSession(problems, problems.length)

  if (!session.current) {
    return (
      <div className="card done">
        <h2>Session complete 🎉</h2>
        <p>You worked through {session.total} problems.</p>
        <button className="btn primary" onClick={onExit}>
          Back to setup
        </button>
      </div>
    )
  }

  return (
    <div className="session">
      <div className="progress-line">
        Problem {session.index + 1} of {session.total}
        <button className="btn ghost" onClick={onExit}>
          Exit
        </button>
      </div>
      <ProblemCard
        problem={session.current}
        answered={session.answered}
        lastResult={session.lastResult}
        mastery={session.mastery}
        leeched={session.leechFlag === session.current.id}
        onSubmit={(input) => void session.submit(input)}
        onRate={(r) => void session.rate(r)}
      />
    </div>
  )
}

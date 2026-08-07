import { useEffect, useState } from 'react'
import { useStore } from '../../app/store'
import { navigate } from '../../app/router'

export function HomeRoute() {
  const { repo, desiredRetention, setDesiredRetention } = useStore()
  const [dueCount, setDueCount] = useState<number | null>(null)
  const [problemCount, setProblemCount] = useState(0)

  useEffect(() => {
    void (async () => {
      const due = await repo.dueCards(new Date(), 9999)
      setDueCount(due.length)
      setProblemCount((await repo.allProblems()).length)
    })()
  }, [repo])

  return (
    <div className="home">
      <section className="hero card">
        <h1>Study Stat 110, the way it actually sticks.</h1>
        <p>
          Active recall, spaced repetition, and interleaved practice over an evidence-based bank of
          Harvard's Introduction to Probability — with simulations to make the counterintuitive parts
          click.
        </p>
        <div className="cta-row">
          <button className="btn primary" onClick={() => navigate('review')}>
            Review {dueCount !== null ? `(${dueCount} due)` : ''}
          </button>
          <button className="btn" onClick={() => navigate('practice')}>
            Interleaved practice
          </button>
          <button className="btn" onClick={() => navigate('learn')}>
            Learn concepts
          </button>
        </div>
      </section>

      <section className="tiles">
        <div className="tile card">
          <div className="tile-num">{problemCount}</div>
          <div className="tile-label">problems in the bank</div>
        </div>
        <div className="tile card">
          <div className="tile-num">{dueCount ?? '—'}</div>
          <div className="tile-label">due for review today</div>
        </div>
        <div className="tile card">
          <label className="tile-label" htmlFor="ret">
            Desired retention
          </label>
          <input
            id="ret"
            type="range"
            min={0.8}
            max={0.97}
            step={0.01}
            value={desiredRetention}
            onChange={(e) => setDesiredRetention(Number(e.target.value))}
          />
          <div className="tile-num small">{Math.round(desiredRetention * 100)}%</div>
        </div>
      </section>
    </div>
  )
}

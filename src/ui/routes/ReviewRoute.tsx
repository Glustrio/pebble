import { useEffect, useState } from 'react'
import { useStore } from '../../app/store'
import type { Problem } from '../../core/types'
import { useProblemSession } from '../useProblemSession'
import { ProblemCard } from '../ProblemCard'

/**
 * Review = spaced repetition. Pulls DUE problem cards (FSRS) plus any brand-new
 * problems the user hasn't seen, capped at the daily review limit.
 */
export function ReviewRoute() {
  const { repo } = useStore()
  const [dueProblems, setDueProblems] = useState<Problem[] | null>(null)

  useEffect(() => {
    void (async () => {
      const [allProblems, due] = await Promise.all([repo.allProblems(), repo.dueCards(new Date(), 50)])
      const dueIds = new Set(due.filter((c) => c.itemType === 'problem').map((c) => c.itemId))
      const seenIds = new Set((await Promise.all(allProblems.map((p) => repo.getCard(p.id)))).flatMap((c, i) => (c ? [allProblems[i]!.id] : [])))
      // Due cards first, then new (never-seen) problems to introduce.
      const dueList = allProblems.filter((p) => dueIds.has(p.id))
      const newList = allProblems.filter((p) => !seenIds.has(p.id))
      setDueProblems([...dueList, ...newList].slice(0, 20))
    })()
  }, [repo])

  if (dueProblems === null) return <div className="card">Loading review queue…</div>
  if (dueProblems.length === 0) {
    return (
      <div className="card done">
        <h2>Nothing due — nicely spaced. ✅</h2>
        <p>Come back later, or use Practice to work ahead with interleaved problems.</p>
      </div>
    )
  }
  return <ReviewSession problems={dueProblems} />
}

function ReviewSession({ problems }: { problems: Problem[] }) {
  const session = useProblemSession(problems, 7)

  if (!session.current) {
    return (
      <div className="card done">
        <h2>Review done 🎉</h2>
        <p>{session.total} items reviewed and rescheduled.</p>
      </div>
    )
  }
  return (
    <div className="session">
      <div className="progress-line">
        Reviewing {session.index + 1} / {session.total}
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

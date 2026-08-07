import { useEffect, useState } from 'react'
import { useStore } from '../../app/store'
import type { Unit } from '../../core/types'
import { downloadJson, readJsonFile } from '../../data/portability/storage'

interface UnitProgress {
  unit: Unit
  mastery: number
  attempts: number
  correct: number
}

export function DashboardRoute() {
  const { repo } = useStore()
  const [rows, setRows] = useState<UnitProgress[]>([])
  const [totalAttempts, setTotalAttempts] = useState(0)

  const load = async () => {
    const units = await repo.allUnits()
    const skills = await repo.allSkills()
    const attempts = await repoAttempts(repo)
    setTotalAttempts(attempts.length)
    const problems = await repo.allProblems()
    setRows(
      units.map((unit) => {
        const skill = skills.find((s) => s.conceptId === unit.id)
        const unitProblemIds = new Set(problems.filter((p) => p.unitId === unit.id).map((p) => p.id))
        const unitAttempts = attempts.filter((a) => unitProblemIds.has(a.problemId))
        return {
          unit,
          mastery: skill?.pLearned ?? 0,
          attempts: unitAttempts.length,
          correct: unitAttempts.filter((a) => a.correct).length,
        }
      }),
    )
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo])

  const handleExport = async () => {
    const json = await repo.exportUserState()
    downloadJson(`pebble-backup-${new Date().toISOString().slice(0, 10)}.json`, json)
  }

  const handleImport = async (file: File) => {
    const json = await readJsonFile(file)
    await repo.importUserState(json)
    await load()
  }

  return (
    <div className="dashboard">
      <h2>Progress</h2>
      <p className="hint-text">
        Mastery is criterion-referenced (an estimate that you can reliably solve a unit's problems),
        not a participation score.
      </p>

      <div className="mastery-list">
        {rows.map((r) => (
          <div key={r.unit.id} className="mastery-row card">
            <div className="mastery-head">
              <strong>
                {r.unit.number}. {r.unit.title}
              </strong>
              <span>{Math.round(r.mastery * 100)}%</span>
            </div>
            <div className="bar">
              <div
                className={r.mastery >= 0.95 ? 'bar-fill mastered' : 'bar-fill'}
                style={{ width: `${Math.round(r.mastery * 100)}%` }}
              />
            </div>
            <div className="mastery-sub">
              {r.attempts > 0 ? `${r.correct}/${r.attempts} correct` : 'no attempts yet'}
            </div>
          </div>
        ))}
      </div>

      <div className="backup card">
        <h3>Backup</h3>
        <p className="hint-text">
          Your data lives only in this browser and can be evicted. Export a JSON backup regularly.
        </p>
        <div className="backup-row">
          <button className="btn" onClick={() => void handleExport()}>
            Export backup
          </button>
          <label className="btn">
            Import backup
            <input
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void handleImport(f)
              }}
            />
          </label>
          <span className="hint-text">{totalAttempts} attempts logged</span>
        </div>
      </div>
    </div>
  )
}

// attempts aren't exposed on Repo directly; read via export payload.
async function repoAttempts(repo: { exportUserState: () => Promise<string> }) {
  const data = JSON.parse(await repo.exportUserState()) as {
    attempts?: { problemId: string; correct: boolean }[]
  }
  return data.attempts ?? []
}

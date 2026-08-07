import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../../app/store'
import type { SimulationMeta, ParadoxCaseStudy } from '../../core/types'
import type { SimProgress, SimRequest } from '../../workers/sim.worker'
import { RepresentationSwitcher } from '../viz/RepresentationSwitcher'

export function SimulateRoute({ param }: { param?: string }) {
  const { repo } = useStore()
  const [sims, setSims] = useState<SimulationMeta[]>([])
  const [paradoxes, setParadoxes] = useState<ParadoxCaseStudy[]>([])
  const [activeId, setActiveId] = useState<string | undefined>(param)
  const [showBayes, setShowBayes] = useState(false)

  useEffect(() => {
    void (async () => {
      setSims(await repo.allSims())
      setParadoxes(await repo.allParadoxes())
    })()
  }, [repo])

  const active = sims.find((s) => s.id === activeId)

  if (!active) {
    return (
      <div className="simulate">
        <h2>Simulations &amp; intuition builders</h2>
        <p className="hint-text">
          Guess first, then run thousands of trials and watch the empirical result converge to theory.
          This is how the counterintuitive results become obvious.
        </p>

        <div className="card">
          <button className="unit-header" onClick={() => setShowBayes((s) => !s)}>
            <span className="unit-title">Bayes &amp; base rates — multi-representation explorer</span>
            <span className="chev">{showBayes ? '▾' : '▸'}</span>
          </button>
          {showBayes && <RepresentationSwitcher />}
        </div>
        <div className="sim-grid">
          {sims.map((s) => {
            const par = paradoxes.find((p) => p.simId === s.id)
            return (
              <button key={s.id} className="sim-tile card" onClick={() => setActiveId(s.id)}>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                {par && <p className="misconception-note">Myth: {par.misconception}</p>}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  const par = paradoxes.find((p) => p.simId === active.id)
  return <SimRunner sim={active} paradox={par} onBack={() => setActiveId(undefined)} key={active.id} />
}

function SimRunner({
  sim,
  paradox,
  onBack,
}: {
  sim: SimulationMeta
  paradox?: ParadoxCaseStudy
  onBack: () => void
}) {
  const [params, setParams] = useState<Record<string, number>>(
    () => Object.fromEntries(sim.params.map((p) => [p.key, p.default])),
  )
  const [seed, setSeed] = useState(12345)
  const [progress, setProgress] = useState<SimProgress | null>(null)
  const [history, setHistory] = useState<number[]>([])
  const [running, setRunning] = useState(false)
  const workerRef = useRef<Worker | null>(null)

  useEffect(() => {
    return () => workerRef.current?.terminate()
  }, [])

  const run = (trials: number) => {
    workerRef.current?.terminate()
    setHistory([])
    setProgress(null)
    setRunning(true)
    const worker = new Worker(new URL('../../workers/sim.worker.ts', import.meta.url), { type: 'module' })
    workerRef.current = worker
    worker.onmessage = (e: MessageEvent<SimProgress>) => {
      setProgress(e.data)
      setHistory((h) => [...h, e.data.proportion])
      if (e.data.finished) {
        setRunning(false)
        worker.terminate()
      }
    }
    const req: SimRequest = { kernelId: sim.kernelId, params, trials, seed }
    worker.postMessage(req)
  }

  return (
    <div className="sim-runner">
      <button className="btn ghost" onClick={onBack}>
        ← All simulations
      </button>
      <h2>{sim.title}</h2>
      <p>{sim.description}</p>
      {paradox && <p className="misconception-note">Common myth: {paradox.misconception}</p>}

      <div className="sim-controls card">
        {sim.params.map((p) => (
          <label key={p.key} className="sim-param">
            {p.label}: <strong>{params[p.key]}</strong>
            <input
              type="range"
              min={p.min}
              max={p.max}
              step={p.step}
              value={params[p.key]}
              onChange={(e) => setParams((prev) => ({ ...prev, [p.key]: Number(e.target.value) }))}
            />
          </label>
        ))}
        <label className="sim-param">
          Seed: <strong>{seed}</strong>
          <input type="number" value={seed} onChange={(e) => setSeed(Number(e.target.value))} />
        </label>
        <div className="run-buttons">
          {[1, 100, 10000].map((n) => (
            <button key={n} className="btn" disabled={running} onClick={() => run(n)}>
              Run {n.toLocaleString()}
            </button>
          ))}
        </div>
      </div>

      {progress && (
        <div className="sim-result card">
          <ConvergencePlot history={history} />
          <p className="sim-readout">
            After <strong>{progress.done.toLocaleString()}</strong> trials: empirical proportion ={' '}
            <strong>{progress.proportion.toFixed(4)}</strong> ({progress.successes} successes)
          </p>
          <p className="theoretical">Theory: {sim.theoretical}</p>
        </div>
      )}
    </div>
  )
}

/** Simple inline-SVG line plot of the running empirical proportion. */
function ConvergencePlot({ history }: { history: number[] }) {
  const w = 520
  const h = 180
  const pad = 28
  const path = useMemo(() => {
    if (history.length < 2) return ''
    return history
      .map((y, i) => {
        const x = pad + (i / (history.length - 1)) * (w - 2 * pad)
        const yy = h - pad - y * (h - 2 * pad)
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yy.toFixed(1)}`
      })
      .join(' ')
  }, [history])

  return (
    <svg className="plot" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="convergence plot">
      <title>Empirical proportion converging toward the theoretical value as trials accumulate</title>
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} className="axis" />
      <line x1={pad} y1={pad} x2={pad} y2={h - pad} className="axis" />
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <g key={t}>
          <line x1={pad - 3} y1={h - pad - t * (h - 2 * pad)} x2={w - pad} y2={h - pad - t * (h - 2 * pad)} className="grid" />
          <text x={4} y={h - pad - t * (h - 2 * pad) + 4} className="tick">
            {t}
          </text>
        </g>
      ))}
      {path && <path d={path} className="series" fill="none" />}
    </svg>
  )
}

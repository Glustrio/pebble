/**
 * Multi-representation switcher for conditional-probability / Bayes reasoning.
 *
 * One scenario (prevalence, sensitivity, specificity over a population) rendered
 * four synchronized ways — probability tree, 2-way table, icon array, and
 * natural frequencies — because natural frequencies (Gigerenzer) and nested-set
 * visuals dramatically improve Bayesian reasoning and defuse base-rate neglect,
 * the single hardest Stat 110 concept. All views derive from the same numbers,
 * so changing the sliders updates every representation at once.
 */
import { useMemo, useState } from 'react'

type Rep = 'tree' | 'table' | 'icons' | 'frequencies'

const REPS: { key: Rep; label: string }[] = [
  { key: 'frequencies', label: 'Natural frequencies' },
  { key: 'tree', label: 'Probability tree' },
  { key: 'table', label: '2-way table' },
  { key: 'icons', label: 'Icon array' },
]

interface Counts {
  population: number
  diseased: number
  healthy: number
  truePos: number
  falseNeg: number
  falsePos: number
  trueNeg: number
  ppv: number // P(disease | positive)
}

export function computeCounts(population: number, prevalence: number, sens: number, spec: number): Counts {
  const diseased = Math.round(population * prevalence)
  const healthy = population - diseased
  const truePos = Math.round(diseased * sens)
  const falseNeg = diseased - truePos
  const falsePos = Math.round(healthy * (1 - spec))
  const trueNeg = healthy - falsePos
  const posTotal = truePos + falsePos
  const ppv = posTotal > 0 ? truePos / posTotal : 0
  return { population, diseased, healthy, truePos, falseNeg, falsePos, trueNeg, ppv }
}

export function RepresentationSwitcher() {
  const [rep, setRep] = useState<Rep>('frequencies')
  const [prevalence, setPrevalence] = useState(0.01)
  const [sens, setSens] = useState(0.95)
  const [spec, setSpec] = useState(0.9)
  const population = 1000

  const c = useMemo(() => computeCounts(population, prevalence, sens, spec), [prevalence, sens, spec])

  return (
    <div className="rep-switcher">
      <div className="sim-controls card">
        <label className="sim-param">
          Prevalence $P(D)$: <strong>{(prevalence * 100).toFixed(1)}%</strong>
          <input type="range" min={0.001} max={0.5} step={0.001} value={prevalence} onChange={(e) => setPrevalence(Number(e.target.value))} />
        </label>
        <label className="sim-param">
          Sensitivity $P(+\mid D)$: <strong>{(sens * 100).toFixed(0)}%</strong>
          <input type="range" min={0.5} max={1} step={0.01} value={sens} onChange={(e) => setSens(Number(e.target.value))} />
        </label>
        <label className="sim-param">
          Specificity $P(-\mid D^c)$: <strong>{(spec * 100).toFixed(0)}%</strong>
          <input type="range" min={0.5} max={1} step={0.01} value={spec} onChange={(e) => setSpec(Number(e.target.value))} />
        </label>
      </div>

      <div className="rep-tabs">
        {REPS.map((r) => (
          <button key={r.key} className={rep === r.key ? 'rep-tab active' : 'rep-tab'} onClick={() => setRep(r.key)}>
            {r.label}
          </button>
        ))}
      </div>

      <div className="rep-panel">
        {rep === 'frequencies' && <Frequencies c={c} />}
        {rep === 'tree' && <Tree c={c} />}
        {rep === 'table' && <TwoWay c={c} />}
        {rep === 'icons' && <Icons c={c} />}
      </div>

      <p className="rep-caption">
        Of {c.population} people, {c.truePos + c.falsePos} test positive but only {c.truePos} are truly
        sick — so a positive test means about a <strong>{(c.ppv * 100).toFixed(1)}%</strong> chance of
        disease, far below the {(sens * 100).toFixed(0)}% sensitivity. That gap is base-rate neglect.
      </p>
    </div>
  )
}

function Frequencies({ c }: { c: Counts }) {
  return (
    <div className="freq-tree">
      Imagine <strong>{c.population}</strong> people.
      <ul>
        <li>
          <strong>{c.diseased}</strong> have the disease → {c.truePos} test positive (true positives),{' '}
          {c.falseNeg} test negative.
        </li>
        <li>
          <strong>{c.healthy}</strong> are healthy → {c.falsePos} test positive (false positives),{' '}
          {c.trueNeg} test negative.
        </li>
        <li>
          So {c.truePos + c.falsePos} test positive in all, of whom {c.truePos} are actually sick:
          <strong> P(disease | +) = {c.truePos}/{c.truePos + c.falsePos} = {(c.ppv * 100).toFixed(1)}%</strong>.
        </li>
      </ul>
    </div>
  )
}

function TwoWay({ c }: { c: Counts }) {
  return (
    <table className="two-way">
      <thead>
        <tr>
          <th></th>
          <th>Test +</th>
          <th>Test −</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th>Disease</th>
          <td>{c.truePos}</td>
          <td>{c.falseNeg}</td>
          <td>{c.diseased}</td>
        </tr>
        <tr>
          <th>Healthy</th>
          <td>{c.falsePos}</td>
          <td>{c.trueNeg}</td>
          <td>{c.healthy}</td>
        </tr>
        <tr>
          <th>Total</th>
          <td>{c.truePos + c.falsePos}</td>
          <td>{c.falseNeg + c.trueNeg}</td>
          <td>{c.population}</td>
        </tr>
      </tbody>
    </table>
  )
}

function Tree({ c }: { c: Counts }) {
  const w = 460
  const h = 220
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="tree-svg" role="img" aria-label="probability tree">
      <title>Probability tree: disease status then test result</title>
      {/* root */}
      <circle cx={30} cy={h / 2} r={5} className="node" />
      {/* branches */}
      <line x1={35} y1={h / 2} x2={180} y2={50} className="axis" />
      <line x1={35} y1={h / 2} x2={180} y2={170} className="axis" />
      <text x={95} y={95} className="tick">D: {c.diseased}</text>
      <text x={95} y={135} className="tick">Dᶜ: {c.healthy}</text>
      {/* leaves */}
      <line x1={185} y1={50} x2={330} y2={25} className="axis" />
      <line x1={185} y1={50} x2={330} y2={75} className="axis" />
      <line x1={185} y1={170} x2={330} y2={145} className="axis" />
      <line x1={185} y1={170} x2={330} y2={195} className="axis" />
      <text x={340} y={29} className="node-label">+ (TP): {c.truePos}</text>
      <text x={340} y={79} className="node-label">− (FN): {c.falseNeg}</text>
      <text x={340} y={149} className="node-label">+ (FP): {c.falsePos}</text>
      <text x={340} y={199} className="node-label">− (TN): {c.trueNeg}</text>
    </svg>
  )
}

function Icons({ c }: { c: Counts }) {
  // Show a scaled icon array (cap at 200 dots) categorizing each person.
  const total = Math.min(c.population, 200)
  const scale = total / c.population
  const tp = Math.round(c.truePos * scale)
  const fp = Math.round(c.falsePos * scale)
  const fn = Math.round(c.falseNeg * scale)
  const dots: string[] = [
    ...Array(tp).fill('#b3261e'), // true positive (sick, +)
    ...Array(fn).fill('#f5a623'), // false negative (sick, -)
    ...Array(fp).fill('#1e5fb0'), // false positive (healthy, +)
  ]
  while (dots.length < total) dots.push('#d1d5db') // true negatives / rest
  return (
    <div>
      <div className="icon-array" role="img" aria-label="icon array of test outcomes">
        {dots.map((color, i) => (
          <span key={i} className="icon-dot" style={{ background: color }} />
        ))}
      </div>
      <p className="rep-caption">
        <span style={{ color: '#b3261e' }}>■</span> sick &amp; positive ·{' '}
        <span style={{ color: '#f5a623' }}>■</span> sick &amp; negative ·{' '}
        <span style={{ color: '#1e5fb0' }}>■</span> healthy &amp; positive (false alarm) ·{' '}
        <span style={{ color: '#9ca3af' }}>■</span> healthy &amp; negative
      </p>
    </div>
  )
}

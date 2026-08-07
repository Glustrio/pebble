/**
 * Interactive distribution family-tree. Renders the distributions as nodes and
 * the typed relationship edges (special-case, limiting, sum-of-iid, etc.) as
 * labeled connectors — the "connections" theme Stat 110 emphasizes. Pure inline
 * SVG (no graph library); a simple layered layout by distribution kind.
 */
import { useMemo, useState } from 'react'
import type { Distribution, DistributionEdge, EdgeType } from '../../core/types'

interface Props {
  distributions: Distribution[]
  edges: DistributionEdge[]
}

const EDGE_COLORS: Record<EdgeType, string> = {
  'special-case-of': '#8b5cf6',
  'limiting-approximation-of': '#2f6f4f',
  'sum-of-iid': '#1e5fb0',
  'conjugate-prior-of': '#a15c00',
  'order-statistic-of': '#b3261e',
  'ratio-of': '#0891b2',
  'count-time-duality': '#db2777',
}

interface Placed {
  d: Distribution
  x: number
  y: number
}

export function FamilyTree({ distributions, edges }: Props) {
  const [hovered, setHovered] = useState<string | null>(null)

  const placed = useMemo<Placed[]>(() => {
    // Column by kind; row by order within kind.
    const kinds: Distribution['kind'][] = ['discrete', 'continuous', 'multivariate']
    const cols = new Map<string, Distribution[]>()
    for (const d of distributions) {
      const arr = cols.get(d.kind) ?? []
      arr.push(d)
      cols.set(d.kind, arr)
    }
    const out: Placed[] = []
    kinds.forEach((kind, ci) => {
      const list = cols.get(kind) ?? []
      list.forEach((d, ri) => {
        out.push({ d, x: 120 + ci * 240, y: 60 + ri * 72 })
      })
    })
    return out
  }, [distributions])

  const posOf = (id: string) => placed.find((p) => p.d.id === id)
  const width = 620
  const height = Math.max(240, 60 + Math.max(...placed.map((p) => p.y), 0) + 60)

  return (
    <div className="family-tree">
      <div className="legend">
        {(Object.keys(EDGE_COLORS) as EdgeType[]).map((t) => (
          <span key={t} className="legend-item">
            <span className="legend-swatch" style={{ background: EDGE_COLORS[t] }} /> {t}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="tree-svg" role="img" aria-label="distribution family tree">
        {edges.map((e) => {
          const from = posOf(e.from)
          const to = posOf(e.to)
          if (!from || !to) return null
          const active = hovered === e.from || hovered === e.to
          return (
            <g key={e.id} opacity={hovered && !active ? 0.15 : 1}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={EDGE_COLORS[e.type]}
                strokeWidth={active ? 2.5 : 1.5}
              />
              {active && (
                <text x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 - 4} className="edge-label">
                  {e.label}
                </text>
              )}
            </g>
          )
        })}
        {placed.map((p) => (
          <g
            key={p.d.id}
            onMouseEnter={() => setHovered(p.d.id)}
            onMouseLeave={() => setHovered(null)}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={p.x - 52}
              y={p.y - 16}
              width={104}
              height={32}
              rx={8}
              className={hovered === p.d.id ? 'node node-active' : 'node'}
            />
            <text x={p.x} y={p.y + 4} textAnchor="middle" className="node-label">
              {p.d.name}
            </text>
          </g>
        ))}
      </svg>
      <p className="hint-text">Hover a distribution to highlight its relationships.</p>
    </div>
  )
}

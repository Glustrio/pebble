import { useEffect, useState } from 'react'
import { useStore } from '../../app/store'
import type { Unit, ConceptAtom, Distribution, DistributionEdge } from '../../core/types'
import { Math, RichText } from '../math/Math'
import { FamilyTree } from '../viz/FamilyTree'
import { sectionResources } from '../../data/resources'

export function LearnRoute({ param }: { param?: string }) {
  const { repo } = useStore()
  const [units, setUnits] = useState<Unit[]>([])
  const [concepts, setConcepts] = useState<ConceptAtom[]>([])
  const [distributions, setDistributions] = useState<Distribution[]>([])
  const [edges, setEdges] = useState<DistributionEdge[]>([])
  const [openUnit, setOpenUnit] = useState<string | undefined>(param)
  const [showTree, setShowTree] = useState(false)

  useEffect(() => {
    void (async () => {
      const us = await repo.allUnits()
      setUnits(us)
      setDistributions(await repo.allDistributions())
      setEdges(await repo.allEdges())
      const all = await Promise.all(us.map((u) => repo.conceptsForUnit(u.id)))
      setConcepts(all.flat())
    })()
  }, [repo])

  return (
    <div className="learn">
      <h2>Learn</h2>

      {distributions.length > 0 && (
        <div className="card">
          <button className="unit-header" onClick={() => setShowTree((s) => !s)}>
            <span className="unit-title">Distribution family tree</span>
            <span className="chev">{showTree ? '▾' : '▸'}</span>
          </button>
          {showTree && <FamilyTree distributions={distributions} edges={edges} />}
        </div>
      )}
      {units.map((u) => {
        const unitConcepts = concepts.filter((c) => c.unitId === u.id)
        const unitDists = distributions.filter((d) => d.unitId === u.id)
        const open = openUnit === u.id
        return (
          <div key={u.id} className="unit card">
            <button className="unit-header" onClick={() => setOpenUnit(open ? undefined : u.id)}>
              <span className="unit-number">{u.number}</span>
              <span className="unit-title">{u.title}</span>
              <span className="pill">{u.chapterRef}</span>
              <span className="chev">{open ? '▾' : '▸'}</span>
            </button>
            {open && (
              <div className="unit-body">
                <p className="unit-summary">{u.summary}</p>

                {unitConcepts.map((c) => (
                  <div key={c.id} className="concept">
                    <h4>
                      {c.title} <span className="pill small">{c.sectionRef}</span>
                    </h4>
                    <p>
                      <RichText text={c.body} />
                    </p>
                    <div className="concept-links">
                      {sectionResources(c.sectionRef).map((l) => (
                        <a key={l.url} href={l.url} target="_blank" rel="noreferrer noopener" className="section-link">
                          {l.label} ↗
                        </a>
                      ))}
                    </div>
                  </div>
                ))}

                {unitDists.length > 0 && (
                  <div className="dist-list">
                    <h3>Distributions</h3>
                    {unitDists.map((d) => (
                      <DistributionCard key={d.id} d={d} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function DistributionCard({ d }: { d: Distribution }) {
  return (
    <div className="dist-card">
      <h4>
        {d.name} <span className="pill small">{d.sectionRef}</span>
      </h4>
      <p className="dist-story">{d.story}</p>
      <table className="dist-table">
        <tbody>
          <tr>
            <th>Support</th>
            <td>
              <Math tex={d.support} />
            </td>
          </tr>
          <tr>
            <th>PMF/PDF</th>
            <td>
              <Math tex={d.pmfOrPdf} />
            </td>
          </tr>
          <tr>
            <th>Mean</th>
            <td>
              <Math tex={d.mean} />
            </td>
          </tr>
          <tr>
            <th>Variance</th>
            <td>
              <Math tex={d.variance} />
            </td>
          </tr>
          {d.mgf && (
            <tr>
              <th>MGF</th>
              <td>
                <Math tex={d.mgf} />
              </td>
            </tr>
          )}
          {d.rCommand && (
            <tr>
              <th>R</th>
              <td>
                <code>{d.rCommand}</code>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

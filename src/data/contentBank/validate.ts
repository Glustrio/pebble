/**
 * Content-bank integrity validation.
 *
 * The bank is hand-authored, so we guard against the ways it can drift out of
 * consistency: dangling unit references, duplicate ids, malformed answer specs,
 * distribution edges pointing at unknown distributions, and missing citations.
 * Run as a unit test over the shipped bank and (later) in the authoring editor.
 */
import type { ContentBank } from '../repo'
import type { AnswerSpec } from '../../core/types'

export interface ValidationIssue {
  entity: string
  id: string
  message: string
}

function answerSpecIssues(id: string, a: AnswerSpec): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  switch (a.kind) {
    case 'numeric':
      if (!Number.isFinite(a.value)) issues.push({ entity: 'problem', id, message: 'numeric value not finite' })
      if (!(a.tolerance >= 0)) issues.push({ entity: 'problem', id, message: 'tolerance must be >= 0' })
      break
    case 'expression':
      if (!a.canonical.trim()) issues.push({ entity: 'problem', id, message: 'expression canonical is empty' })
      break
    case 'multiple-choice': {
      if (a.options.length < 2) issues.push({ entity: 'problem', id, message: 'MC needs >= 2 options' })
      const correct = a.options.filter((o) => o.correct).length
      if (correct !== 1) issues.push({ entity: 'problem', id, message: `MC must have exactly 1 correct option, has ${correct}` })
      break
    }
    case 'which-distribution':
      if (!a.distributionId.trim()) issues.push({ entity: 'problem', id, message: 'which-distribution missing id' })
      break
    case 'self-graded-proof':
      if (!a.modelAnswer.trim()) issues.push({ entity: 'problem', id, message: 'proof missing model answer' })
      if (a.rubric.length === 0) issues.push({ entity: 'problem', id, message: 'proof missing rubric' })
      break
  }
  return issues
}

function findDupes(ids: string[]): string[] {
  const seen = new Set<string>()
  const dupes = new Set<string>()
  for (const id of ids) {
    if (seen.has(id)) dupes.add(id)
    seen.add(id)
  }
  return [...dupes]
}

export function validateBank(bank: ContentBank): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const unitIds = new Set((bank.units ?? []).map((u) => u.id))
  const distIds = new Set((bank.distributions ?? []).map((d) => d.id))
  const simIds = new Set((bank.sims ?? []).map((s) => s.id))

  for (const dup of findDupes((bank.units ?? []).map((u) => u.id)))
    issues.push({ entity: 'unit', id: dup, message: 'duplicate unit id' })
  for (const dup of findDupes((bank.problems ?? []).map((p) => p.id)))
    issues.push({ entity: 'problem', id: dup, message: 'duplicate problem id' })
  for (const dup of findDupes((bank.distributions ?? []).map((d) => d.id)))
    issues.push({ entity: 'distribution', id: dup, message: 'duplicate distribution id' })

  for (const c of bank.concepts ?? []) {
    if (!unitIds.has(c.unitId)) issues.push({ entity: 'concept', id: c.id, message: `unknown unitId ${c.unitId}` })
    if (!c.sectionRef.trim()) issues.push({ entity: 'concept', id: c.id, message: 'missing sectionRef citation' })
  }

  for (const p of bank.problems ?? []) {
    if (!unitIds.has(p.unitId)) issues.push({ entity: 'problem', id: p.id, message: `unknown unitId ${p.unitId}` })
    if (!p.sectionRef.trim()) issues.push({ entity: 'problem', id: p.id, message: 'missing sectionRef citation' })
    if (p.steps.length === 0) issues.push({ entity: 'problem', id: p.id, message: 'no worked-solution steps' })
    if (p.strategyTags.length === 0) issues.push({ entity: 'problem', id: p.id, message: 'no strategy tags (needed for interleaving)' })
    issues.push(...answerSpecIssues(p.id, p.answer))
    if (p.answer.kind === 'which-distribution' && !distIds.has(p.answer.distributionId))
      issues.push({ entity: 'problem', id: p.id, message: `answer references unknown distribution ${p.answer.distributionId}` })
  }

  for (const d of bank.distributions ?? []) {
    if (!unitIds.has(d.unitId)) issues.push({ entity: 'distribution', id: d.id, message: `unknown unitId ${d.unitId}` })
    for (const field of ['pmfOrPdf', 'mean', 'variance', 'story', 'support'] as const) {
      if (!d[field] || !String(d[field]).trim())
        issues.push({ entity: 'distribution', id: d.id, message: `missing ${field}` })
    }
  }

  for (const e of bank.edges ?? []) {
    if (!distIds.has(e.from)) issues.push({ entity: 'edge', id: e.id, message: `edge.from unknown distribution ${e.from}` })
    if (!distIds.has(e.to)) issues.push({ entity: 'edge', id: e.id, message: `edge.to unknown distribution ${e.to}` })
  }

  for (const par of bank.paradoxes ?? []) {
    if (!simIds.has(par.simId)) issues.push({ entity: 'paradox', id: par.id, message: `unknown simId ${par.simId}` })
  }

  return issues
}

/**
 * Answer grading.
 *
 * The hard case is free-response math: symbolic `simplify(a-b)==0` is undecidable
 * in general, so we grade by NUMERIC EQUIVALENCE via random sampling — evaluate
 * both the student's expression and the canonical answer at several random
 * assignments of the free variables and require agreement within tolerance. This
 * correctly accepts equivalent forms (1/2 == 0.5, C(n,k) == n!/(k!(n-k)!), n*p ==
 * p*n) without a full CAS.
 *
 * math.js is the heaviest dependency; the UI lazy-loads THIS module on the
 * grading path so it stays out of the offline shell. The functions here are pure.
 */
import { evaluate } from 'mathjs'
import type { AnswerSpec, MultipleChoiceOption } from '../types'

export interface GradeResult {
  correct: boolean
  /** True when the student's input could not be parsed/evaluated. */
  parseError?: boolean
  /** Misconception tag when a tagged multiple-choice distractor was chosen. */
  misconception?: string
  /** Diagnostic note for feedback (e.g. "right value, wrong form"). */
  note?: string
}

function tryEval(expr: string, scope?: Record<string, number>): number | null {
  try {
    // math.js rejects an explicit `undefined` scope arg, so omit it entirely.
    const v = scope === undefined ? evaluate(expr) : evaluate(expr, scope)
    if (typeof v === 'number' && Number.isFinite(v)) return v
    return null
  } catch {
    return null
  }
}

function approxEqual(a: number, b: number, tol: number): boolean {
  const diff = Math.abs(a - b)
  if (diff <= tol) return true
  // Relative tolerance for large magnitudes.
  const scale = Math.max(Math.abs(a), Math.abs(b))
  return diff <= tol * scale
}

export function gradeNumeric(
  input: string,
  spec: Extract<AnswerSpec, { kind: 'numeric' }>,
): GradeResult {
  const v = tryEval(input)
  if (v === null) return { correct: false, parseError: true }
  return { correct: approxEqual(v, spec.value, spec.tolerance) }
}

export function gradeExpression(
  input: string,
  spec: Extract<AnswerSpec, { kind: 'expression' }>,
  opts: { samples?: number; tolerance?: number } = {},
): GradeResult {
  const samples = opts.samples ?? 12
  const tolerance = opts.tolerance ?? 1e-6

  // Sample the free variables. We try an integer-ish range first (so factorials
  // and combinatorial forms stay well-defined), and if the canonical is
  // undefined there, retry the same sample with a fractional value in (0,1) —
  // this covers probability-domain variables (e.g. inverse-CDF answers where
  // 1-U must stay positive) without special-casing variable names.
  const integerScope = (s: number): Record<string, number> => {
    const scope: Record<string, number> = {}
    for (const varName of spec.freeVars) {
      scope[varName] = 2 + ((s * 7 + varName.charCodeAt(0)) % 9)
    }
    if ('n' in scope && 'k' in scope && scope.k! > scope.n!) {
      ;[scope.n, scope.k] = [scope.k!, scope.n!]
    }
    return scope
  }
  const fractionalScope = (s: number): Record<string, number> => {
    const scope: Record<string, number> = {}
    for (const varName of spec.freeVars) {
      // Spread of distinct values strictly inside (0,1).
      scope[varName] = 0.1 + (((s * 7 + varName.charCodeAt(0)) % 8) + 0.5) * 0.1
    }
    return scope
  }

  let evaluatedAny = false
  for (let s = 0; s < samples; s++) {
    for (const scope of [integerScope(s), fractionalScope(s)]) {
      const b = tryEval(spec.canonical, scope)
      if (b === null) continue // canonical undefined here; try the next scope
      const a = tryEval(input, scope)
      if (a === null) return { correct: false, parseError: true }
      evaluatedAny = true
      if (!approxEqual(a, b, tolerance)) return { correct: false }
      break // this sample evaluated cleanly; move to the next sample
    }
  }
  if (!evaluatedAny) return { correct: false, parseError: true }
  return { correct: true }
}

export function gradeMultipleChoice(
  chosenId: string,
  spec: Extract<AnswerSpec, { kind: 'multiple-choice' }>,
): GradeResult {
  const opt: MultipleChoiceOption | undefined = spec.options.find((o) => o.id === chosenId)
  if (!opt) return { correct: false, note: 'unknown option' }
  if (opt.correct) return { correct: true }
  return { correct: false, misconception: opt.misconception }
}

export function gradeWhichDistribution(
  chosenId: string,
  spec: Extract<AnswerSpec, { kind: 'which-distribution' }>,
): GradeResult {
  return { correct: chosenId === spec.distributionId }
}

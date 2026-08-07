/**
 * Lazy grading bridge. math.js is the heaviest dependency, so the whole grading
 * module (which imports it) is dynamically imported on first use, keeping it out
 * of the offline app shell.
 */
import type { AnswerSpec } from '../core/types'
import type { GradeResult } from '../core/grading/grade'

export async function gradeAnswer(input: string, spec: AnswerSpec): Promise<GradeResult> {
  const g = await import('../core/grading/grade')
  switch (spec.kind) {
    case 'numeric':
      return g.gradeNumeric(input, spec)
    case 'expression':
      return g.gradeExpression(input, spec)
    case 'multiple-choice':
      return g.gradeMultipleChoice(input, spec)
    case 'which-distribution':
      return g.gradeWhichDistribution(input, spec)
    case 'self-graded-proof':
      // Self-graded: the UI collects the user's self-rating; nothing to auto-check.
      return { correct: false, note: 'self-graded' }
  }
}

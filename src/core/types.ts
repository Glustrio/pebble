/**
 * Pebble domain types — the shared vocabulary for the whole app.
 *
 * These live in `core/` and are pure data: no React, no Dexie, no DOM. Both the
 * content bank (static, shipped) and the per-user state (writable) are described
 * here. See docs/superpowers/specs for the design rationale.
 */

// ---------------------------------------------------------------------------
// Content taxonomy: Unit -> Concept atom -> Item
// ---------------------------------------------------------------------------

/** A textbook chapter / course unit. 13 total (Ch12 MCMC & Ch13 advanced). */
export interface Unit {
  id: string
  /** 1-based chapter number in Blitzstein & Hwang 2nd ed. */
  number: number
  title: string
  /** e.g. "B&H Ch. 4". */
  chapterRef: string
  summary: string
  prereqUnitIds: string[]
  /** Ch12 (MCMC) and Ch13 (Poisson processes) are book-only / advanced. */
  advanced?: boolean
}

/** The smallest teachable idea; the unit of mastery tracking + spaced review. */
export interface ConceptAtom {
  id: string
  unitId: string
  title: string
  /** e.g. "B&H §4.4". */
  sectionRef: string
  /** Markdown/LaTeX body of the concept. */
  body: string
  /** Concept atoms this one depends on (for prereq gating + BKT). */
  prereqConceptIds: string[]
}

/** The cross-cutting problem-solving strategy dimension (orthogonal to topic). */
export type StrategyTag =
  | 'story-proof'
  | 'lotus'
  | 'indicators-linearity'
  | 'conditioning-lotp'
  | 'bayes'
  | 'symmetry'
  | 'first-step-analysis'
  | 'universality-of-uniform'
  | 'adams-law'
  | 'eves-law'
  | 'inequality'
  | 'mgf'
  | 'convolution'
  | 'transformation-jacobian'
  | 'order-statistics'
  | 'complement-counting'
  | 'inclusion-exclusion'
  | 'naive-probability'

export type Difficulty = 'intro' | 'core' | 'challenge'

// ---------------------------------------------------------------------------
// Distributions + relationship graph
// ---------------------------------------------------------------------------

export type DistributionKind = 'discrete' | 'continuous' | 'multivariate'

export interface Distribution {
  id: string
  name: string
  kind: DistributionKind
  /** Human-readable parameter list, e.g. "n (trials), p (success prob)". */
  params: string
  /** Support of the distribution, LaTeX. */
  support: string
  /** PMF (discrete) or PDF (continuous), LaTeX. */
  pmfOrPdf: string
  /** CDF if closed-form, LaTeX. Optional (many have none). */
  cdf?: string
  mean: string
  variance: string
  mgf?: string
  /** The generative "story" — Stat 110's core pedagogy. */
  story: string
  /** R command, e.g. "rbinom(n, size, prob)". */
  rCommand?: string
  unitId: string
  sectionRef: string
}

export type EdgeType =
  | 'special-case-of'
  | 'limiting-approximation-of'
  | 'sum-of-iid'
  | 'conjugate-prior-of'
  | 'order-statistic-of'
  | 'ratio-of'
  | 'count-time-duality'

/** Typed edge in the distribution family tree. */
export interface DistributionEdge {
  id: string
  from: string // Distribution id
  to: string // Distribution id
  type: EdgeType
  /** The transformation/story on this edge, e.g. "Bin(n,p) → Pois(np) as n→∞, p→0". */
  label: string
}

// ---------------------------------------------------------------------------
// Problems + answer specs
// ---------------------------------------------------------------------------

/** One step of a worked solution — used by the tutor and worked-example fading. */
export interface SolutionStep {
  /** What the student is trying to do at this step. */
  prompt: string
  /** The resulting expression/result, LaTeX. */
  expression: string
  /** Why this step is valid (the rule/theorem). Powers self-explanation prompts. */
  justification: string
}

export interface MultipleChoiceOption {
  id: string
  /** LaTeX/markdown label. */
  label: string
  correct: boolean
  /** If this option encodes a known misconception, name it (drives remediation). */
  misconception?: string
}

export type AnswerSpec =
  | { kind: 'numeric'; value: number; tolerance: number }
  | { kind: 'expression'; canonical: string; freeVars: string[] }
  | { kind: 'multiple-choice'; options: MultipleChoiceOption[] }
  | { kind: 'which-distribution'; distributionId: string; params?: string }
  | { kind: 'self-graded-proof'; modelAnswer: string; rubric: string[] }

export interface Problem {
  id: string
  /** Problem statement, LaTeX/markdown. */
  statement: string
  difficulty: Difficulty
  unitId: string
  topicTags: string[]
  strategyTags: StrategyTag[]
  /** Ordered worked solution steps. */
  steps: SolutionStep[]
  answer: AnswerSpec
  /** Citation, e.g. "B&H §2.3". */
  sectionRef: string
  /** Optional deep-link to the official lecture/resource. */
  lectureUrl?: string
}

// ---------------------------------------------------------------------------
// Paradox case studies + simulations
// ---------------------------------------------------------------------------

/** A recurring teaching vehicle isolating one misconception. */
export interface ParadoxCaseStudy {
  id: string
  title: string
  /** The single misconception this isolates. */
  misconception: string
  narrative: string
  simId: string
  /** Concept atoms this case study reinforces. */
  relatedConceptIds: string[]
}

/** Metadata for a simulation surface (kernel lives in core/sim). */
export interface SimulationMeta {
  id: string
  title: string
  /** Maps to a pure kernel function id in core/sim. */
  kernelId: string
  description: string
  /** Parameters the user can tweak (rendered as controls). */
  params: SimParamSpec[]
  /** The theoretical value/curve to overlay on the empirical result. */
  theoretical: string
  defaultTrials: number
}

export interface SimParamSpec {
  key: string
  label: string
  min: number
  max: number
  step: number
  default: number
}

/** Any reviewable item maps to exactly one FSRS card. */
export type ItemType = 'concept' | 'problem' | 'distribution'

export interface ItemRef {
  itemId: string
  itemType: ItemType
}

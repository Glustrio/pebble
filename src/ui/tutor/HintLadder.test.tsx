import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { HintLadder } from './HintLadder'
import type { Problem } from '../../core/types'

const problem: Problem = {
  id: 'test-p',
  statement: 'compute something',
  difficulty: 'core',
  unitId: 'u1',
  topicTags: ['counting'],
  strategyTags: ['bayes', 'symmetry'],
  steps: [
    { prompt: 'first', expression: 'a', justification: 'because' },
    { prompt: 'last', expression: 'z', justification: 'done' },
  ],
  answer: { kind: 'numeric', value: 1, tolerance: 1e-9 },
  sectionRef: 'B&H §1.1',
}

describe('HintLadder', () => {
  it('reveals hints progressively when clicked', () => {
    render(<HintLadder problem={problem} attempted={false} />)
    const btn = screen.getByRole('button')
    fireEvent.click(btn)
    expect(screen.getByText(/Restate the problem/)).toBeInTheDocument()
  })

  it('blocks the bottom-out rung until an attempt is made', () => {
    render(<HintLadder problem={problem} attempted={false} />)
    const btn = screen.getByRole('button')
    for (let i = 0; i < 8; i++) fireEvent.click(btn)
    // With no attempt, rung 5 (the answer) stays locked.
    expect(screen.queryByText(/5 · The answer/)).not.toBeInTheDocument()
    expect(screen.getByText(/Make an attempt first/)).toBeInTheDocument()
  })

  it('unlocks the answer rung once an attempt is recorded', () => {
    render(<HintLadder problem={problem} attempted={true} />)
    const btn = screen.getByRole('button')
    for (let i = 0; i < 5; i++) fireEvent.click(btn)
    expect(screen.getByText(/5 · The answer/)).toBeInTheDocument()
  })

  it('shows the strategy tags in the strategy hint', () => {
    render(<HintLadder problem={problem} attempted={true} />)
    const btn = screen.getByRole('button')
    for (let i = 0; i < 2; i++) fireEvent.click(btn)
    expect(screen.getByText(/bayes, symmetry/)).toBeInTheDocument()
  })
})

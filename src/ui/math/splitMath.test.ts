import { describe, it, expect } from 'vitest'
import { splitMath } from './Math'

describe('splitMath', () => {
  it('returns a single text part when there is no math', () => {
    expect(splitMath('hello world')).toEqual([{ math: false, value: 'hello world' }])
  })

  it('splits a single inline math run', () => {
    expect(splitMath('E is $p$ here')).toEqual([
      { math: false, value: 'E is ' },
      { math: true, value: 'p' },
      { math: false, value: ' here' },
    ])
  })

  it('handles math at the start and end', () => {
    expect(splitMath('$a$ and $b$')).toEqual([
      { math: true, value: 'a' },
      { math: false, value: ' and ' },
      { math: true, value: 'b' },
    ])
  })

  it('treats an unmatched $ as literal text', () => {
    expect(splitMath('cost is $5 today')).toEqual([{ math: false, value: 'cost is $5 today' }])
  })

  it('drops empty runs', () => {
    // "$a$$b$" -> math a, (empty text dropped), math b
    expect(splitMath('$a$$b$')).toEqual([
      { math: true, value: 'a' },
      { math: true, value: 'b' },
    ])
  })
})

import { describe, it, expect } from 'vitest'
import { latexToAscii } from './MathInput'

describe('latexToAscii', () => {
  it('converts a simple fraction', () => {
    expect(latexToAscii('\\frac{1}{2}')).toBe('(1)/(2)')
  })
  it('converts dfrac too', () => {
    expect(latexToAscii('\\dfrac{1-p}{p}')).toBe('(1-p)/(p)')
  })
  it('converts binomial to combinations', () => {
    expect(latexToAscii('\\binom{n}{k}')).toBe('combinations(n,k)')
  })
  it('converts cdot and lambda', () => {
    expect(latexToAscii('2 \\cdot \\lambda')).toBe('2 * lambda')
  })
  it('converts exponent braces', () => {
    expect(latexToAscii('e^{t}')).toBe('e^(t)')
  })
})

import { describe, it, expect } from 'vitest'
import { isLeech, LEECH_LAPSE_THRESHOLD } from './leech'

describe('isLeech', () => {
  it('is false below the lapse threshold', () => {
    expect(isLeech(LEECH_LAPSE_THRESHOLD - 1)).toBe(false)
  })

  it('is true at the lapse threshold', () => {
    expect(isLeech(LEECH_LAPSE_THRESHOLD)).toBe(true)
  })

  it('is true above the threshold', () => {
    expect(isLeech(LEECH_LAPSE_THRESHOLD + 5)).toBe(true)
  })

  it('uses Anki’s conventional 8-lapse rule by default', () => {
    expect(LEECH_LAPSE_THRESHOLD).toBe(8)
  })
})

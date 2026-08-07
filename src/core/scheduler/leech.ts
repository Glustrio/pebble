/**
 * Leech detection. A "leech" is a card you repeatedly fail — a signal the card
 * is overloaded, memorized without understanding, or interfering with a
 * confusable sibling. Anki's convention flags a card as a leech at 8 lapses; we
 * suspend it and prompt the student to rewrite/split rather than piling on more
 * failing reviews.
 */
export const LEECH_LAPSE_THRESHOLD = 8

export function isLeech(lapses: number): boolean {
  return lapses >= LEECH_LAPSE_THRESHOLD
}

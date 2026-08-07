/**
 * Official, freely-available Stat 110 resources. We LINK to these rather than
 * rehost anything — the 2nd-edition textbook is copyrighted, so we point at the
 * authors' free materials and Harvard's public course pages. Per-concept section
 * references (B&H §x.y) live on the concept atoms and deep-link here.
 */

export interface Resource {
  title: string
  url: string
  kind: 'textbook' | 'lectures' | 'course' | 'cheatsheet' | 'practice'
  note: string
  license?: string
}

export const resources: Resource[] = [
  {
    title: 'Introduction to Probability (1st ed.) — free PDF',
    url: 'http://probabilitybook.net',
    kind: 'textbook',
    note: 'The authors post the full first edition free. Chapter and section structure matches the 2nd edition Pebble cites (B&H §x.y).',
  },
  {
    title: 'Stat 110 — full lecture videos (YouTube)',
    url: 'https://www.youtube.com/playlist?list=PL2SOU6wwxB0uwwH80KTQ6ht66KWxbzTIo',
    kind: 'lectures',
    note: "Joe Blitzstein's complete 34-lecture Harvard course. Individual concepts deep-link to the relevant lecture.",
  },
  {
    title: 'Introduction to Probability (Stat110x) on edX',
    url: 'https://www.edx.org/learn/probability/harvard-university-introduction-to-probability',
    kind: 'course',
    note: 'The self-paced HarvardX version, free to audit.',
  },
  {
    title: 'Probability Cheatsheet (Chen & Blitzstein)',
    url: 'https://github.com/wzchen/probability_cheatsheet',
    kind: 'cheatsheet',
    note: 'The official 10-page distribution/formula reference. Pebble’s distribution cards mirror its tables.',
    license: 'CC BY-NC-SA 4.0',
  },
  {
    title: 'Course site & handouts (Harvard)',
    url: 'https://stat110.hsites.harvard.edu/home',
    kind: 'course',
    note: 'Syllabus, math review, and topic handouts.',
  },
  {
    title: 'Strategic Practice & Homework sets (with solutions)',
    url: 'https://stat110.hsites.harvard.edu/home',
    kind: 'practice',
    note: 'The 11 themed problem sets, each with full worked solutions. Pebble’s problems are original but organized by the same strategies.',
    license: 'Harvard-hosted',
  },
]

/**
 * Build a deep link for a concept's section reference. The free materials aren't
 * addressable per-section, so we point at the lecture playlist and the textbook
 * site; the section string (e.g. "B&H §4.4") tells the reader exactly where to go.
 */
export function sectionResources(sectionRef: string): { label: string; url: string }[] {
  return [
    { label: `Read ${sectionRef} (textbook)`, url: 'http://probabilitybook.net' },
    { label: 'Watch the lectures', url: 'https://www.youtube.com/playlist?list=PL2SOU6wwxB0uwwH80KTQ6ht66KWxbzTIo' },
  ]
}

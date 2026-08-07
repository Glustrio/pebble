# Pebble — Stat 110 study app

A local-first, evidence-based web app for learning **Harvard's Stat 110
(Introduction to Probability)**, grounded in the companion textbook *Introduction
to Probability, 2nd ed.* (Blitzstein & Hwang, 2019).

Named after "Pebble World" — the book's metaphor for a sample space.

## Why it's built this way

Every core mechanic traces to a specific learning-science result:

| Mechanic | Evidence |
|---|---|
| Active recall (produce-answer-before-reveal) | Testing effect — Roediger & Karpicke |
| Spaced repetition (FSRS) | Spacing effect — Cepeda 2006 (spaced won 259/271 comparisons) |
| Interleaved practice by strategy | Rohrer 2006 (mixed ≫ blocked for math) |
| 5-rung Polya hint ladder + worked-example fading | Polya; VanLehn; ITS ~0.66; expertise-reversal effect |
| Simulation + natural frequencies | Monte Carlo + LLN; Gigerenzer |
| Mastery gating (criterion-referenced) | Bloom mastery learning (~0.59) |
| **No** heavy gamification | Overjustification effect (Deci/Lepper) |

Stat 110 is fundamentally a *pattern-recognition* course — its point is teaching
you **which tool applies** (Bayes vs. LOTP vs. indicators vs. LOTUS vs. symmetry).
So the app is built around active retrieval of the right strategy under
interleaving, plus simulation to defuse the course's famous counterintuitive
results (Monty Hall, birthday, base-rate neglect).

## Features

- **Review** — spaced repetition (FSRS) over due items; produce an answer before
  any reveal; full worked feedback; self-rate to reschedule.
- **Practice** — interleaved queue, scopeable by unit or problem-solving strategy.
- **Learn** — concept atoms + distribution reference cards (story / PMF-PDF / mean
  / variance / MGF) and an interactive **distribution family-tree**.
- **Simulate** — Monty Hall, birthday, gambler's ruin (more added) run in a Web
  Worker with a live empirical-vs-theoretical convergence plot; seeded and
  reproducible.
- **Progress** — per-unit criterion-referenced mastery bars; leech detection;
  one-click JSON backup export/import.
- **Tutor** — 5-rung Polya hint ladder (the answer stays locked until you attempt)
  and worked-example fading that adapts to your mastery.

## Tech

React + TypeScript + Vite, dependency-light, offline PWA. No backend — all data
lives in your browser (IndexedDB via Dexie); export JSON to back up or move
devices.

- **KaTeX** for math rendering (MathML layer for screen readers)
- **MathLive** for math input
- **ts-fsrs** for spaced-repetition scheduling
- **Dexie** (IndexedDB) for persistence
- **math.js** for answer grading (numeric random-sampling equivalence; lazy-loaded)
- **pure-rand** for seeded Monte Carlo (in a Web Worker)

The correctness-critical logic (scheduling, RNG, grading, mastery/BKT,
interleaving, tutor, simulation kernels) lives in a **pure `src/core/`** layer with
no React or DOM dependency, and is exhaustively unit-tested.

## Content integrity

Problems and distribution cards are **original** (not transcriptions of Harvard's
CC BY-NC-SA sets); each cites a textbook section and deep-links to the official
lecture. Every distribution formula and problem answer was verified by an
independent adversarial fact-checking pass, and tests assert that each numeric /
expression answer key grades itself correct.

## Develop

```bash
npm install
npm run dev       # start the dev server
npm run verify    # typecheck + test + production build (must be green)
npm test          # vitest
```

## Layout

```
src/
  core/    pure logic: scheduler, rng, grading, mastery, selector, tutor, sim
  data/    Dexie schema, repo, JSON export/import, the content bank
  workers/ simulation Web Worker
  ui/      React routes + math/viz/tutor components
  app/     shell, router, store, PWA registration
docs/superpowers/specs/   the design spec
```

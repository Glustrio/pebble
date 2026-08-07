# Pebble — Stat 110 Study App: Design Spec

**Date:** 2026-08-07
**Status:** Approved (full scope), implementation starting
**Location:** `~/dev/pebble`

---

## 1. Purpose & scope

Pebble is a local-first web app that helps a student learn **all of Harvard's
Stat 110 (Introduction to Probability, Blitzstein)** and retain it long-term. It
is grounded in the companion textbook *Introduction to Probability, 2nd ed.*
(Blitzstein & Hwang, 2019) — the student's local copy — and in the free official
resources (YouTube lectures, Strategic-Practice sets, the CC-licensed cheatsheet).

The design is **evidence-first**. Every core mechanic traces to a specific
learning-science result:

| Mechanic | Evidence |
|---|---|
| Active recall (produce-answer-before-reveal) | Testing effect — Roediger & Karpicke |
| Spaced repetition (FSRS) | Spacing effect — Cepeda 2006 (spaced won 259/271) |
| Interleaved practice by strategy | Rohrer 2006 (mixed ≫ blocked for math) |
| 5-rung hint ladder + worked-example fading | Polya; VanLehn inner/outer loop; ITS effect ~0.66; expertise-reversal |
| Simulation + natural frequencies | Monte Carlo + LLN; Gigerenzer natural frequencies |
| Mastery gating (criterion-referenced) | Bloom mastery learning (~0.59) |
| **Avoid** heavy extrinsic gamification | Overjustification effect (Deci/Lepper) |

**Full scope, this project (no deferral):** all 13 textbook chapters; the 5-rung
Polya inner-loop tutor with worked-example fading; the full paradox track &
simulation library; the interactive distribution family-tree; the
multi-representation switcher; leech detection & remediation; BKT adaptivity; and
PWA offline polish.

**Explicit non-goals:** no backend, no accounts, no cross-device sync (JSON
export/import is the backup + transfer path), no heavy gamification (leagues, XP,
currency, ranked leaderboards), no rehosting of Harvard's CC BY-NC-SA problem PDFs
(we author original items in the same style and deep-link + cite instead).

---

## 2. Architecture

Local-first React/TS/Vite SPA, deployable as an offline PWA. Three layers with a
**hard boundary** — the correctness-critical logic never touches React or the DOM.

```
src/
  core/          # PURE. No React, no DOM. Fully unit-tested. Reusable in workers.
    scheduler/   # ts-fsrs wrapper: schedule(card, rating, now) -> {card, log}
    rng/         # seedable RNG (pure-rand) — deterministic, reproducible
    grading/     # answer-equivalence grader (numeric sampling, MC, distribution, proof-rubric)
    mastery/     # BKT per-skill estimate + criterion-referenced mastery rollup
    selector/    # interleaving queue builder + due-item selection + strategy filter
    tutor/       # hint-ladder state machine + worked-example fading policy
    sim/          # simulation kernels (pure functions): montyHall(rng,n), birthday(...), ...
    types.ts     # shared domain types
  data/          # Dexie/IndexedDB. Static bank (read-only) vs per-user state (writable).
    db.ts        # schema + migrations
    contentBank/  # shipped JSON: units, concepts, distributions, problems, sims, edges
    repo.ts      # typed queries (due cards, by-strategy, mastery rollups)
    portability/ # JSON export / import; storage.persist(); estimate()
  workers/
    sim.worker.ts # runs core/sim kernels off the main thread, posts incremental progress
  ui/            # React. Routes + components. No probability logic lives here.
    routes/      # Review, Practice, Learn, Simulate, Dashboard, Editor
    math/        # KaTeX render wrapper; MathLive input wrapper
    viz/          # inline-SVG charts; representation switcher; family-tree graph
    tutor/       # hint-ladder UI; faded-step UI; self-explanation prompts
  app/           # router, layout, providers, PWA registration
```

**Rules**
- `core/` imports nothing from `data/`, `ui/`, or `workers/`. It is the only place
  scheduling, RNG, grading, mastery, and simulation math live.
- Heavy deps (`mathjs`, and the family-tree/graph rendering) are **lazy-loaded**
  route chunks so the offline shell stays small.
- Simulations run in a Web Worker seeded with a stored seed; results are
  reproducible and the UI never freezes.

---

## 3. Tech stack (dependency-light, verified)

- **React + TS + Vite** (`react-ts` template); **Vitest** + `@testing-library/react`
  + `jsdom` + `fake-indexeddb` for tests.
- **KaTeX** via a thin wrapper (`renderToString(tex,{throwOnError:false,output:'htmlAndMathml'})`)
  — MathML for screen readers; avoids the lightly-maintained `react-katex`.
- **MathLive** mathfield for math input (virtual keyboard; outputs LaTeX/MathJSON).
- **ts-fsrs** (zero-dep FSRS scheduler).
- **Dexie.js** (IndexedDB). Tables: `problems`, `concepts`, `distributions`,
  `sims`, `edges` (content bank) + `cards` (FSRS state) + `logs` (append-only
  ReviewLog) + `skills` (BKT state) + `prefs`. Query due via
  `db.cards.where('due').below(Date.now())`.
- **math.js** — **lazy-loaded on the grading path only**. Grade by **numeric
  equivalence via random sampling** of free variables within tolerance (symbolic
  `simplify()==0` is undecidable). Accepts `1/2`==`0.5`, `n!/(k!(n-k)!)`==`C(n,k)`.
  Distinguishes "wrong value" from "right value, wrong form".
- **pure-rand** (zero-dep, seedable) inside a Web Worker for Monte Carlo.
- **Charts:** hand-rolled inline SVG (progress bars, mastery heatmap, convergence
  plot, review forecast). No Recharts unless a chart genuinely needs it.
- **vite-plugin-pwa** (`registerType:'autoUpdate'`, Workbox precache) — offline is
  trivial since all data is local.

---

## 4. Data model

### 4.1 Content taxonomy (3 layers)
- **Unit** (13, one per textbook chapter; Ch12 MCMC & Ch13 Poisson Processes tagged
  "advanced"). Fields: id, number, title, `chapterRef`, summary, prereqUnitIds.
- **Concept atom** — smallest teachable idea (LOTUS, Fundamental Bridge, Adam's Law,
  Eve's Law, Universality of the Uniform, first-step analysis, inclusion–exclusion…).
  Fields: id, unitId, title, `sectionRef` (e.g. `B&H §4.4`), body (LaTeX), the unit
  of mastery tracking + spaced review.
- **Item** — anything reviewable/practiceable (concept card, problem, distribution
  card). Each maps to one FSRS `card`.

### 4.2 First-class entities
- **Distribution**: name, kind (discrete/continuous/multivariate), params, support,
  PMF/PDF, CDF, mean, variance, MGF, **story** (generative narrative), R command.
  ~17: Bernoulli, Binomial, Geometric/FirstSuccess, NegBinomial, Hypergeometric,
  Poisson, DiscreteUniform, Uniform, Normal, Exponential, Beta, Gamma, Chi-Square,
  Student-t, Multinomial, MVN, Cauchy.
- **DistributionEdge** (typed relationship graph): `special-case-of`,
  `limiting-approximation-of` (Bin→Pois, Bin→Normal), `sum-of-iid`
  (Bernoulli→Bin, Geom→NegBin, Exp→Gamma), `conjugate-prior-of` (Beta→Binomial,
  Gamma→Poisson), `order-statistic-of` (Unif→Beta), `ratio-of` (Normal→Cauchy,
  Normal/√(χ²/df)→t), `count-time-duality` (Poisson process ↔ Exp/Gamma). Renders as
  the interactive family tree; each edge carries the transformation/story text.
- **Problem**: statement (LaTeX), difficulty, `source` (cite `§` + optional lecture
  link), `topicTags[]`, **`strategyTags[]`** (orthogonal dimension powering
  interleaving), ordered **worked-solution steps** (each step: prompt, expression,
  justification — used by the tutor and by fading), `answerSpec`, and
  **misconception-tagged distractors**.
- **StrategyTag** (cross-cutting, topic-independent): story-proof, LOTUS,
  indicators+linearity, conditioning/LOTP, Bayes, symmetry, first-step-analysis,
  universality-of-uniform, adams-law, eves-law, inequality, MGF, convolution,
  transformation/Jacobian, order-statistics, complement-counting.
- **ParadoxCaseStudy**: one of the recurring vehicles (birthday, Monty Hall,
  matching/de Montmort, gambler's ruin, coupon collector, St. Petersburg, Simpson's,
  Banach matchbox, two-envelope), each with a `simId`, the single misconception it
  isolates, and revisit links across units.
- **Simulation**: id, title, `kernelId` (→ a pure `core/sim` function), parameter
  schema (sliders), the theoretical value/curve to overlay, default trial counts.

### 4.3 Per-user state (separate, exportable)
- **Card** (FSRS): due, stability, difficulty, scheduled_days, reps, lapses, state,
  last_review — one per item.
- **ReviewLog** (append-only): rating, state, interval, timestamp — powers dashboard.
- **Skill/BKT**: per concept-atom {pLearned, guess, slip, transit} estimate.
- **AttemptHistory**: per problem — chosen distractor (misconception signal), hints
  used, faded-step correctness, time-per-step.
- **Prefs**: desiredRetention (0.90), daily new/review caps, streak state, seed.

### 4.4 Answer specs (grading)
- `numeric` — value + tolerance.
- `expression` — canonical LaTeX/MathJSON; graded by numeric random-sampling
  equivalence over free variables.
- `multiple-choice` — options, each optionally tagged with a misconception → branches
  to the matching intervention.
- `which-distribution` — pick from the distribution set (+ params).
- `self-graded-proof` — reveal model story-proof; user self-rates against a rubric;
  rating feeds FSRS.

---

## 5. Core mechanics (behavior)

1. **Active-recall loop.** Every item requires a produced answer before any reveal;
   full worked feedback always follows; user rates (Again/Hard/Good/Easy) → FSRS.
2. **FSRS scheduling.** Single Desired-Retention knob (0.90 default). Daily new/review
   caps prevent the documented 20-new→200-review snowball.
3. **Interleaved practice.** Selector builds a mixed cross-topic/strategy queue;
   prompts "pick your strategy before you compute"; scope-able to an exam range.
4. **Two-loop tutor.** *Outer loop:* BKT per-skill mastery picks the next item and
   drives worked-example fading (full worked → completion → backward-faded → solve-alone),
   fading up as mastery rises to avoid expertise reversal. *Inner loop:* 5-rung Polya
   hint ladder — (1) restate unknown+given → (2) strategy heuristic nudge → (3) correct
   setup/which theorem → (4) one worked step → (5) bottom-out answer. An attempt or
   self-explanation is required before the bottom-out rung unlocks; a short delay
   discourages hint-gaming. Self-explanation prompts appear at faded gaps.
5. **Simulation.** "Guess → Run N trials → See it" with a live empirical-vs-theoretical
   convergence plot; seeded/reproducible; runs in a worker. Full library covers the
   paradox track + LLN/CLT + distribution demos.
6. **Multi-representation switcher.** For conditional-probability & counting problems,
   one toggle renders the same scenario as probability tree ↔ 2-way table ↔ Venn ↔
   icon array ↔ area model ↔ natural frequencies, kept in sync.
7. **Mastery & leeches.** Criterion-referenced per-unit mastery bars gated on recall +
   problem success. Leech detection (8-lapse rule) auto-flags, suspends, and prompts a
   rewrite/split; surfaces confusable pairs (PMF vs PDF, covariance vs correlation,
   Binomial vs Hypergeometric).
8. **Motivation, lightweight only.** "Ready to review" count + gentle optional streak
   with a forgiving freeze. No leagues/XP/currency.

### Hard-concept interventions (built into content + UI)
Base-rate neglect → natural-frequency icon-array with prevalence slider; Monty
Hall/Boy-Girl → side-by-side protocol + extreme case + simulator; joint/marginal/
conditional → 2D grid slice-and-rescale; independence vs conditional independence →
collider/explaining-away demo + paired quiz; LOTUS vs distribution → side-by-side +
Jensen counterexample; indicators+linearity → decompose-the-count scaffold + matching
problem; Adam/Eve laws → curve vs random-variable visual + ANOVA-style variance split;
Jacobians → mass-conservation animation + checklist; convolution → slide-and-flip
animation; order statistics/Beta-Gamma → colored-regions + 2D independence scatter;
Poisson process → dual-panel timeline + reset-the-clock; MGFs → three-payoffs toolkit;
story-proofs → "tell the story" graded mode.

---

## 6. Phased roadmap (verifiable vertical slices)

Each phase ends green (typecheck + tests) and usable. Built in this order:

- **Phase 0 — Scaffold.** Vite react-ts, vitest, lint, dir structure, CI-style
  `npm run verify` (typecheck + test + build). *Exit:* empty app builds & tests pass.
- **Phase 1 — Pure core (TDD).** scheduler, rng, grading, selector, mastery(BKT),
  tutor state machine, sim kernels — all as tested pure functions. *Exit:* high core
  coverage, deterministic.
- **Phase 2 — Data layer.** Dexie schema, repo queries, JSON export/import,
  storage.persist. Tested with fake-indexeddb. *Exit:* round-trip persistence + backup.
- **Phase 3 — Content bank (Units 1–4) + authoring format.** Distributions, concepts,
  problems (original, cited), sims metadata. Editor to add your own. *Exit:* real bank
  loads; editor writes valid items.
- **Phase 4 — Review + Practice UI.** Active-recall loop, KaTeX render, MathLive input,
  interleaved practice, grading wired. *Exit:* you can actually study Units 1–4.
- **Phase 5 — Tutor.** 5-rung hint ladder UI + worked-example fading + self-explanation.
- **Phase 6 — Simulation + paradox track.** Worker pipeline, convergence plot, sim
  library, paradox case studies.
- **Phase 7 — Dashboard, mastery, leeches.** Mastery bars, review forecast, leech
  flow, confusable-pair surfacing.
- **Phase 8 — Multi-representation switcher + distribution family-tree.**
- **Phase 9 — Units 5–13 content** (incl. advanced MCMC/Poisson-process units).
- **Phase 10 — PWA polish + a11y pass + export/import UX + docs.**

---

## 7. Testing strategy

- **Core:** exhaustive Vitest unit tests. Determinism (same seed → same run),
  scheduling monotonicity, grader equivalence table (`1/2`==`0.5`, `C(n,k)`==
  `n!/(k!(n-k)!)`, tolerance, wrong-form vs wrong-value), BKT update math, selector
  interleaving invariants (no long same-topic runs), tutor gating (bottom-out locked
  until attempt).
- **Data:** fake-indexeddb round-trips; export→import identity; migration safety.
- **UI:** @testing-library/react for the review loop, grading feedback, hint ladder
  gating, and the representation switcher staying in sync.
- **Sim:** test the pure kernels directly (worker wiring tested separately).
- `npm run verify` = typecheck + test + build; must be green at every phase boundary.

---

## 8. Open questions (resolved)

1. **Licensing** → author original items in Blitzstein's style; cite `§` + deep-link
   official resources; never rehost CC BY-NC-SA PDFs.
2. **Grading scope** → numeric/expression (math.js sampling) + misconception MC +
   which-distribution + self-graded proof rubric.
3. **Content authoring cost** → accepted; seed Units 1–4 first, editor for the rest,
   Units 5–13 in Phase 9.
4. **BKT priors** → start with reasonable hand-tuned per-skill priors
   (guess≈0.2, slip≈0.1, transit≈0.15, p0≈0.3); tune later from attempt logs.
5. **Multivariable-calculus prereq** → in-app math-review refresher gating the
   joint/transformation units; link out for depth.
6. **Sync** → local-first only; JSON export/import is the bridge. Accepted.
7. **Sim performance** → worker + incremental progress; default trial buttons 1 / 100 /
   10k; cap animated draws, batch beyond.
8. **KaTeX coverage** → sufficient for Stat 110 notation; MathML for a11y; revisit only
   if a specific glyph fails.
```

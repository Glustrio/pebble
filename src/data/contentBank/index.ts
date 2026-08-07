/**
 * The assembled, shipped content bank. Loaded into Dexie on app start and
 * validated in tests via validateBank.
 *
 * Units 1–4 are hand-authored here; Units 5–13 come from the authored +
 * fact-checked extended modules (u10 & u12 hand-authored).
 */
import type { ContentBank } from '../repo'
import { units } from './units'
import { concepts } from './concepts'
import { distributions, distributionEdges } from './distributions'
import { problems } from './problems'
import { sims, paradoxes } from './sims'
import { unitsExtended } from './units_5_13'
import { conceptsExtended } from './concepts_5_13'
import { distributionsExtended } from './distributions_5_13'
import { problemsExtended } from './problems_5_13'
import { unitsInequalitiesMCMC, conceptsInequalitiesMCMC, problemsInequalitiesMCMC } from './units_10_12'
import { problemsMore } from './problems_more'
import { problemsU2 } from './problems_u2'

export const contentBank: ContentBank = {
  units: [...units, ...unitsExtended, ...unitsInequalitiesMCMC].sort((a, b) => a.number - b.number),
  concepts: [...concepts, ...conceptsExtended, ...conceptsInequalitiesMCMC],
  distributions: [...distributions, ...distributionsExtended],
  edges: distributionEdges,
  problems: [
    ...problems,
    ...problemsExtended,
    ...problemsInequalitiesMCMC,
    ...problemsMore,
    ...problemsU2,
  ],
  sims,
  paradoxes,
}

export { units, concepts, distributions, distributionEdges, problems, sims, paradoxes }

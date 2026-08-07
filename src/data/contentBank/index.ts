/**
 * The assembled, shipped content bank. Loaded into Dexie on app start and
 * validated in tests via validateBank.
 */
import type { ContentBank } from '../repo'
import { units } from './units'
import { concepts } from './concepts'
import { distributions, distributionEdges } from './distributions'
import { problems } from './problems'
import { sims, paradoxes } from './sims'

export const contentBank: ContentBank = {
  units,
  concepts,
  distributions,
  edges: distributionEdges,
  problems,
  sims,
  paradoxes,
}

export { units, concepts, distributions, distributionEdges, problems, sims, paradoxes }

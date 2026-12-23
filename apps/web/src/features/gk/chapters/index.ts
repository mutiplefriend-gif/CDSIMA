import {
  selectDailyGkQuestionIndices,
  type GkBranchId,
} from '@cdsima/shared';
import type { GkChapterContent, GkQuestionItem } from '../gkTypes.js';
import {
  BUDDHISM_MAURYAS_CHAPTER,
  GUPTA_SOUTH_CHAPTER,
  INDUS_VEDIC_CHAPTER,
} from './historyBatch1.js';
import {
  BHAKTI_MARATHAS_CHAPTER,
  MODERN_INDIA_CHAPTER,
  SULTANATE_MUGHALS_CHAPTER,
} from './historyBatch2.js';
import {
  INDIAN_CULTURE_CHAPTER,
  WORLD_CIVILIZATIONS_CHAPTER,
  WORLD_WARS_UN_CHAPTER,
} from './worldCultureBatch.js';
import {
  INDIA_CLIMATE_SOILS_CHAPTER,
  INDIA_ECON_GEO_CHAPTER,
  INDIA_PHYSIOGRAPHY_CHAPTER,
  INDIA_RIVERS_CHAPTER,
} from './indianGeoBatch.js';
import {
  ATMOSPHERE_CURRENTS_CHAPTER,
  EARTH_TECTONICS_CHAPTER,
  LANDFORMS_MAPS_CHAPTER,
} from './worldGeoBatch.js';
import {
  CONSTITUTION_PREAMBLE_CHAPTER,
  EMERGENCY_BODIES_CHAPTER,
  FR_DPSP_DUTIES_CHAPTER,
  JUDICIARY_STATE_CHAPTER,
  UNION_PARLIAMENT_CHAPTER,
} from './polityBatch.js';
import {
  BANKING_RBI_CHAPTER,
  FISCAL_GST_CHAPTER,
  NATIONAL_INCOME_CHAPTER,
  TRADE_BOP_PLANNING_CHAPTER,
} from './economyBatch.js';
import {
  PHYSICS_ELECTRICITY_CHAPTER,
  PHYSICS_MECHANICS_CHAPTER,
  PHYSICS_OPTICS_CHAPTER,
} from './physicsBatch.js';
import {
  BIO_CELL_SYSTEMS_CHAPTER,
  BIO_GENETICS_DISEASE_CHAPTER,
  CHEM_ATOMS_PERIODIC_CHAPTER,
  CHEM_EVERYDAY_CHAPTER,
} from './chemBioBatch.js';
import {
  ARMED_FORCES_RANKS_CHAPTER,
  CLIMATE_CONVENTIONS_CHAPTER,
  DEFENCE_ORGS_TECH_CHAPTER,
  ECOSYSTEMS_BIODIVERSITY_CHAPTER,
} from './envDefenceBatch.js';

export const AUTHORED_GK_CHAPTERS: readonly GkChapterContent[] = [
  // Indian History (6)
  INDUS_VEDIC_CHAPTER,
  BUDDHISM_MAURYAS_CHAPTER,
  GUPTA_SOUTH_CHAPTER,
  SULTANATE_MUGHALS_CHAPTER,
  BHAKTI_MARATHAS_CHAPTER,
  MODERN_INDIA_CHAPTER,
  // World History & Culture (3)
  WORLD_CIVILIZATIONS_CHAPTER,
  WORLD_WARS_UN_CHAPTER,
  INDIAN_CULTURE_CHAPTER,
  // Indian Geography (4)
  INDIA_PHYSIOGRAPHY_CHAPTER,
  INDIA_RIVERS_CHAPTER,
  INDIA_CLIMATE_SOILS_CHAPTER,
  INDIA_ECON_GEO_CHAPTER,
  // World & Physical Geography (3)
  EARTH_TECTONICS_CHAPTER,
  ATMOSPHERE_CURRENTS_CHAPTER,
  LANDFORMS_MAPS_CHAPTER,
  // Indian Polity & Constitution (5)
  CONSTITUTION_PREAMBLE_CHAPTER,
  FR_DPSP_DUTIES_CHAPTER,
  UNION_PARLIAMENT_CHAPTER,
  JUDICIARY_STATE_CHAPTER,
  EMERGENCY_BODIES_CHAPTER,
  // Indian Economy (4)
  NATIONAL_INCOME_CHAPTER,
  BANKING_RBI_CHAPTER,
  FISCAL_GST_CHAPTER,
  TRADE_BOP_PLANNING_CHAPTER,
  // General Science: Physics (3)
  PHYSICS_MECHANICS_CHAPTER,
  PHYSICS_OPTICS_CHAPTER,
  PHYSICS_ELECTRICITY_CHAPTER,
  // General Science: Chemistry (2)
  CHEM_ATOMS_PERIODIC_CHAPTER,
  CHEM_EVERYDAY_CHAPTER,
  // General Science: Biology (2)
  BIO_CELL_SYSTEMS_CHAPTER,
  BIO_GENETICS_DISEASE_CHAPTER,
  // Environment & Ecology (2)
  ECOSYSTEMS_BIODIVERSITY_CHAPTER,
  CLIMATE_CONVENTIONS_CHAPTER,
  // Defence Awareness (2)
  ARMED_FORCES_RANKS_CHAPTER,
  DEFENCE_ORGS_TECH_CHAPTER,
] as const;

export function findAuthoredGkChapter(slug: string): GkChapterContent | undefined {
  return AUTHORED_GK_CHAPTERS.find((c) => c.slug === slug);
}

export function getChapterAllQuestions(chapter: GkChapterContent): GkQuestionItem[] {
  return [
    ...chapter.part11BeginnerPractice,
    ...chapter.part12IntermediatePractice,
    ...chapter.part13AdvancedPractice,
    ...chapter.part14CdsLevelPractice,
    ...chapter.part18ChapterTest,
  ];
}

export function getAllGkQuestions(): GkQuestionItem[] {
  return AUTHORED_GK_CHAPTERS.flatMap(getChapterAllQuestions);
}

export function getGkQuestionsByBranch(branch: GkBranchId): GkQuestionItem[] {
  return AUTHORED_GK_CHAPTERS.filter((c) => c.branch === branch).flatMap(getChapterAllQuestions);
}

/**
 * Round-robin balanced sampler returning up to `count` unique GK questions
 * across all 11 subject branches (supports both 120-Q official & 100-Q mocks).
 */
export function getBalancedGkMockQuestions(count: 100 | 120): GkQuestionItem[] {
  const buckets = AUTHORED_GK_CHAPTERS.map((ch) => getChapterAllQuestions(ch));
  const picked: GkQuestionItem[] = [];
  let round = 0;
  while (picked.length < count) {
    let addedInRound = false;
    for (const bucket of buckets) {
      if (picked.length >= count) break;
      if (round < bucket.length) {
        const q = bucket[round];
        if (q) {
          picked.push(q);
          addedInRound = true;
        }
      }
    }
    if (!addedInRound) break;
    round += 1;
  }
  return picked;
}

export function getDailyGkQuestions(dateStr: string, count = 10): GkQuestionItem[] {
  const pool = getAllGkQuestions();
  return selectDailyGkQuestionIndices(pool.length, count, dateStr)
    .map((idx) => pool[idx])
    .filter((q): q is GkQuestionItem => q !== undefined);
}

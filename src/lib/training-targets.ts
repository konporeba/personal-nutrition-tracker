// The day's macro targets once training is counted. The calorie side of this is
// `target + burned` (day-ledger.ts, calorie-ring.tsx); without the same step for
// the macros, a training day raised the calorie budget and left protein, carbs
// and fat adding up to the resting one. Kept dependency-free so the smoke script
// asserts against the same code the UI runs.
import {
  FAT_CALORIE_SHARE,
  KCAL_PER_G_CARB,
  KCAL_PER_G_FAT,
  type Targets,
} from '@/lib/derive-targets';

/** The three macro targets, without the calories. */
export type MacroTargets = Omit<Targets, 'calories'>;

/**
 * The resting macro targets plus the grams the day's burn earns.
 *
 * The same split as `deriveTargets`: protein follows body weight, so training
 * leaves it alone; fat takes its fixed share of the extra calories and carbs take
 * the rest. The result is grams only, on purpose: a raised *calorie* target must
 * never reach the ledger or the ring, which add `burned` themselves and would
 * count the session twice.
 *
 * Applied when a day is shown, never stored. `daily_targets` keeps the resting
 * numbers, so editing or deleting a session corrects its day by itself.
 */
export function macrosWithTraining(resting: Targets, burned: number): MacroTargets {
  const extraFat = Math.round((FAT_CALORIE_SHARE * burned) / KCAL_PER_G_FAT);
  const extraCarbs = Math.round((burned - extraFat * KCAL_PER_G_FAT) / KCAL_PER_G_CARB);
  return {
    protein_g: resting.protein_g,
    carbs_g: resting.carbs_g + extraCarbs,
    fat_g: resting.fat_g + extraFat,
  };
}

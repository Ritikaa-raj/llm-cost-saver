import type { Model } from "./models";
import type { Task, Tier } from "./tiers";

export type Quality = "frontier" | "good" | "cheapest";

export type Line = {
  modelId: string;
  requests: number;
  inTokens: number;
  outTokens: number;
  task: Task;
  quality: Quality;
  repeatedShare: number; // 0 to 1
  batchShare: number; // 0 to 1
};

export type TierOf = (modelId: string, task: Task) => Tier;

const MIN_TIER: Record<Quality, Tier> = { frontier: 3, good: 2, cheapest: 1 };
export const CACHE_HIT = 0.9; // assumed share of repeated tokens served from cache
export const COMMITTED_DISCOUNT = 0.2;
export const ROUTED_SHARE = 0.6; // assumed share of easy requests

export function monthlyCost(line: Line, model: Model, cache = false, batch = false): number {
  const inputMillions = (line.requests * line.inTokens) / 1e6;
  const outputMillions = (line.requests * line.outTokens) / 1e6;
  let inPrice = model.inPerM;
  if (cache) {
    const repeated = CACHE_HIT * model.cacheReadPerM + (1 - CACHE_HIT) * model.cacheWritePerM;
    const blended = line.repeatedShare * repeated + (1 - line.repeatedShare) * model.inPerM;
    inPrice = Math.min(model.inPerM, blended);
  }
  const total = inputMillions * inPrice + outputMillions * model.outPerM;
  return batch ? total * (1 - line.batchShare * model.batchDiscount) : total;
}

// Lever order: downgrade, caching, batch, committed capacity.
// Each lever applies to what is left after the one before, so nothing is counted twice.
export function optimise(line: Line, models: Model[], tierOf: TierOf) {
  const current = models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const allowed = models.filter((m) => tierOf(m.id, line.task) >= MIN_TIER[line.quality]);
  const best = allowed.reduce(
    (a, b) => (monthlyCost(line, b, true, true) < monthlyCost(line, a, true, true) ? b : a),
    current,
  );

  const now = monthlyCost(line, current);
  const downgraded = monthlyCost(line, best);
  const cached = monthlyCost(line, best, true);
  const batched = monthlyCost(line, best, true, true);
  const final = batched * (1 - COMMITTED_DISCOUNT);

  return {
    best,
    current: now,
    final,
    levers: {
      downgrade: now - downgraded,
      caching: downgraded - cached,
      batch: cached - batched,
      committed: batched - final,
    },
  };
}

// An alternative to a full downgrade. It is never added to the headline total.
export function routingSaving(line: Line, models: Model[], tierOf: TierOf): number {
  const current = models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);
  const now = monthlyCost(line, current);
  const cheapest = Math.min(
    now,
    ...models.filter((m) => tierOf(m.id, line.task) >= 1).map((m) => monthlyCost(line, m)),
  );
  return ROUTED_SHARE * (now - cheapest);
}

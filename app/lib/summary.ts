import { optimise, type Line } from "./engine";
import { MODELS } from "./models";
import { tierOf } from "./tiers";

// Headline numbers for a set of workloads: one place, used by the report and the share image.
export function summarise(lines: Line[]) {
  const results = lines.map((line) => optimise(line, MODELS, tierOf));
  const current = results.reduce((sum, r) => sum + r.current, 0);
  const optimised = results.reduce((sum, r) => sum + r.final, 0);
  return { current, optimised, annualSavings: (current - optimised) * 12 };
}

export const formatUsd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

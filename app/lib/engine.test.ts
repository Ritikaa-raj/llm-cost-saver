import { describe, expect, it } from "vitest";
import { monthlyCost, optimise, routingSaving, type Line } from "./engine";
import type { Model } from "./models";

// Made-up prices so that tests do not break when real prices change
const big: Model = { id: "big", provider: "Test", size: "flagship", inPerM: 10, outPerM: 20, cacheReadPerM: 1, cacheWritePerM: 10, batchDiscount: 0.5 };
const small: Model = { ...big, id: "small", size: "small", inPerM: 1, outPerM: 2, cacheReadPerM: 0.1, cacheWritePerM: 1 };
const models = [big, small];
const tierOf = (id: string) => (id === "big" ? 3 : 2);

const line: Line = { modelId: "big", requests: 1_000_000, inTokens: 1, outTokens: 1, task: "chat", quality: "good", repeatedShare: 0.5, batchShare: 0.5 };

describe("cost engine", () => {
  it("calculates the current monthly cost", () => {
    expect(monthlyCost(line, big)).toBeCloseTo(30);
  });

  it("recommends a cheaper model that meets the quality bar", () => {
    expect(optimise(line, models, tierOf).best.id).toBe("small");
  });

  it("keeps a frontier model when the line must stay frontier", () => {
    expect(optimise({ ...line, quality: "frontier" }, models, tierOf).best.id).toBe("big");
  });

  it("does not double count levers", () => {
    const result = optimise(line, models, tierOf);
    const sum = Object.values(result.levers).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(result.current - result.final);
  });

  it("works out caching on the recommended model, not the replaced one", () => {
    const result = optimise(line, models, tierOf);
    expect(result.levers.caching).toBeCloseTo(monthlyCost(line, small) - monthlyCost(line, small, true));
  });

  it("applies batch pricing only to traffic that can wait", () => {
    expect(monthlyCost(line, big, false, true)).toBeCloseTo(30 * 0.75);
    expect(monthlyCost({ ...line, batchShare: 0 }, big, false, true)).toBeCloseTo(30);
  });

  it("reports no routing saving on the cheapest model", () => {
    expect(routingSaving({ ...line, modelId: "small" }, models, tierOf)).toBeCloseTo(0);
  });
});

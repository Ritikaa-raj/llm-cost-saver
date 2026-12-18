import { describe, expect, it } from "vitest";
import { createLimiter } from "./limits";

describe("createLimiter", () => {
  it("blocks the request after the limit is reached", () => {
    const limiter = createLimiter(2, 1000);
    expect(limiter.allow("a", 0)).toBe(true);
    expect(limiter.allow("a", 10)).toBe(true);
    expect(limiter.allow("a", 20)).toBe(false);
  });

  it("counts each key separately", () => {
    const limiter = createLimiter(1, 1000);
    expect(limiter.allow("a", 0)).toBe(true);
    expect(limiter.allow("b", 0)).toBe(true);
  });

  it("allows requests again after the window has passed", () => {
    const limiter = createLimiter(1, 1000);
    expect(limiter.allow("a", 0)).toBe(true);
    expect(limiter.allow("a", 500)).toBe(false);
    expect(limiter.allow("a", 1500)).toBe(true);
  });
});

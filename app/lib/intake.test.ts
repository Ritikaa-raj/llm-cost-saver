import { describe, expect, it } from "vitest";
import { buildSystemPrompt, parseIntakeResponse } from "./intake";
import { MODELS } from "./models";

const good = {
  modelId: "gpt-6.2-sol",
  requests: 40000,
  inTokens: 1500,
  outTokens: 400,
  task: "chat",
  quality: "good",
  repeatedPercent: 60,
  batchPercent: 0,
  inferred: ["quality", "batchPercent"],
};

const reply = (line: unknown) => JSON.stringify({ lines: [line] });

describe("parseIntakeResponse", () => {
  it("accepts a valid answer and keeps the inferred fields", () => {
    const result = parseIntakeResponse(reply(good));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.lines[0].requests).toBe(40000);
      expect(result.lines[0].inferred).toEqual(["quality", "batchPercent"]);
    }
  });

  it("accepts JSON wrapped in a markdown code fence", () => {
    const result = parseIntakeResponse("```json\n" + reply(good) + "\n```");
    expect(result.ok).toBe(true);
  });

  it("rejects text that is not JSON", () => {
    expect(parseIntakeResponse("Sure! Here is your workload.").ok).toBe(false);
  });

  it("rejects a model id that is not in our price list", () => {
    expect(parseIntakeResponse(reply({ ...good, modelId: "gpt-4o" })).ok).toBe(false);
  });

  it("rejects numbers sent as strings", () => {
    expect(parseIntakeResponse(reply({ ...good, requests: "40000" })).ok).toBe(false);
  });

  it("rejects numbers outside the allowed range", () => {
    expect(parseIntakeResponse(reply({ ...good, repeatedPercent: 150 })).ok).toBe(false);
    expect(parseIntakeResponse(reply({ ...good, requests: -5 })).ok).toBe(false);
  });

  it("rejects an unknown task or quality", () => {
    expect(parseIntakeResponse(reply({ ...good, task: "poetry" })).ok).toBe(false);
    expect(parseIntakeResponse(reply({ ...good, quality: "best" })).ok).toBe(false);
  });

  it("rejects an empty list of lines", () => {
    expect(parseIntakeResponse('{"lines":[]}').ok).toBe(false);
  });

  it("drops unknown names from the inferred list", () => {
    const result = parseIntakeResponse(reply({ ...good, inferred: ["quality", "colour"] }));
    expect(result.ok && result.lines[0].inferred).toEqual(["quality"]);
  });
});

describe("buildSystemPrompt", () => {
  it("lists every model id we have prices for", () => {
    const prompt = buildSystemPrompt();
    for (const m of MODELS) expect(prompt).toContain(m.id);
  });
});

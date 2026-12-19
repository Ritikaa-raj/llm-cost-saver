import { describe, expect, it } from "vitest";
import { parseLead, parseLines } from "./report";
import { summarise } from "./summary";

const line = {
  modelId: "gpt-6.2-sol",
  requests: 40000,
  inTokens: 1500,
  outTokens: 400,
  task: "chat",
  quality: "good",
  repeatedShare: 0.5,
  batchShare: 0,
};

const lead = { reportId: "0123456789ab", email: "Ada@Example.com ", kind: "report" };

describe("parseLines", () => {
  it("accepts valid workloads", () => {
    expect(parseLines([line])?.length).toBe(1);
  });

  it("rejects an unknown model", () => {
    expect(parseLines([{ ...line, modelId: "made-up" }])).toBe(null);
  });

  it("rejects shares above 1 and negative numbers", () => {
    expect(parseLines([{ ...line, repeatedShare: 1.5 }])).toBe(null);
    expect(parseLines([{ ...line, requests: -1 }])).toBe(null);
  });

  it("rejects an empty list and more than 8 workloads", () => {
    expect(parseLines([])).toBe(null);
    expect(parseLines(Array(9).fill(line))).toBe(null);
  });
});

describe("parseLead", () => {
  it("accepts a lead and cleans the email", () => {
    const result = parseLead(lead);
    expect(result.ok && result.lead.email).toBe("ada@example.com");
  });

  it("rejects an invalid email", () => {
    expect(parseLead({ ...lead, email: "not-an-email" }).ok).toBe(false);
  });

  it("rejects a report id that is not one we create", () => {
    expect(parseLead({ ...lead, reportId: "../etc/passwd" }).ok).toBe(false);
  });

  it("drops a role that is not in the list", () => {
    const result = parseLead({ ...lead, role: "Wizard" });
    expect(result.ok && result.lead.role).toBe(null);
  });
});

describe("summarise", () => {
  it("adds up all workloads and gives yearly savings of 12 months", () => {
    const one = summarise([line as never]);
    const two = summarise([line as never, line as never]);
    expect(Math.round(two.current)).toBe(Math.round(one.current * 2));
    expect(Math.round(one.annualSavings)).toBe(Math.round((one.current - one.optimised) * 12));
  });
});

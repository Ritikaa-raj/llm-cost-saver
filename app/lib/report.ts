// Checks for data that comes from the browser before it is saved.
import type { Line, Quality } from "./engine";
import { TASK_VALUES } from "./intake";
import { MODELS } from "./models";
import type { Task } from "./tiers";

export const ROLES = [
  "Founder or CEO",
  "Engineering lead",
  "Developer",
  "Product or operations",
  "Finance",
  "Other",
] as const;

export const SPEND_BANDS = [
  "Under $500 a month",
  "$500 to $2,000 a month",
  "$2,000 to $10,000 a month",
  "$10,000 to $50,000 a month",
  "Over $50,000 a month",
] as const;

export const LEAD_KINDS = ["report", "price_alert"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

export type Lead = {
  reportId: string;
  email: string;
  company: string | null;
  role: string | null;
  spendBand: string | null;
  kind: LeadKind;
  wantsCall: boolean;
};

const MAX_LINES = 8;
const QUALITIES: readonly Quality[] = ["frontier", "good", "cheapest"];
const REPORT_ID = /^[a-f0-9]{12}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function inRange(v: unknown, min: number, max: number): v is number {
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
}

export const isReportId = (id: unknown): id is string =>
  typeof id === "string" && REPORT_ID.test(id);

// Returns the workloads if every field is valid, otherwise null
export function parseLines(raw: unknown): Line[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_LINES) return null;

  const lines: Line[] = [];
  for (const item of raw) {
    if (!isRecord(item)) return null;
    if (typeof item.modelId !== "string" || !MODELS.some((m) => m.id === item.modelId)) return null;
    if (!inRange(item.requests, 0, 1e9)) return null;
    if (!inRange(item.inTokens, 0, 1e6)) return null;
    if (!inRange(item.outTokens, 0, 1e6)) return null;
    if (!inRange(item.repeatedShare, 0, 1)) return null;
    if (!inRange(item.batchShare, 0, 1)) return null;
    if (!TASK_VALUES.includes(item.task as Task)) return null;
    if (!QUALITIES.includes(item.quality as Quality)) return null;

    lines.push({
      modelId: item.modelId,
      requests: item.requests,
      inTokens: item.inTokens,
      outTokens: item.outTokens,
      task: item.task as Task,
      quality: item.quality as Quality,
      repeatedShare: item.repeatedShare,
      batchShare: item.batchShare,
    });
  }
  return lines;
}

function optionalText(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const text = v.trim().slice(0, max);
  return text === "" ? null : text;
}

export function parseLead(raw: unknown): { ok: true; lead: Lead } | { ok: false; error: string } {
  if (!isRecord(raw)) return { ok: false, error: "Invalid request." };
  if (!isReportId(raw.reportId)) return { ok: false, error: "Unknown report." };

  const email = typeof raw.email === "string" ? raw.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!LEAD_KINDS.includes(raw.kind as LeadKind)) return { ok: false, error: "Invalid request." };

  const role = optionalText(raw.role, 60);
  const spendBand = optionalText(raw.spendBand, 60);
  return {
    ok: true,
    lead: {
      reportId: raw.reportId,
      email,
      company: optionalText(raw.company, 100),
      role: role && (ROLES as readonly string[]).includes(role) ? role : null,
      spendBand: spendBand && (SPEND_BANDS as readonly string[]).includes(spendBand) ? spendBand : null,
      kind: raw.kind as LeadKind,
      wantsCall: raw.wantsCall === true,
    },
  };
}

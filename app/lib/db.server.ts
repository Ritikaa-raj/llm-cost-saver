// Server-only: talks to Supabase over its REST API. The secret key never reaches the browser.
import { randomBytes } from "node:crypto";
import type { Line } from "./engine";
import { isReportId, type Lead } from "./report";

function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) throw new Error("Database is not configured");
  return { url: url.replace(/\/$/, ""), key };
}

async function rest(path: string, init: RequestInit = {}) {
  const { url, key } = config();
  return fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, "content-type": "application/json", ...init.headers },
    signal: AbortSignal.timeout(8000),
  });
}

// The report holds only the workloads and the headline numbers. No email, no company.
export async function saveReport(lines: Line[], current: number, optimised: number) {
  const id = randomBytes(6).toString("hex");
  const res = await rest("reports", {
    method: "POST",
    headers: { prefer: "return=minimal" },
    body: JSON.stringify({ id, lines, current_monthly: current, optimised_monthly: optimised }),
  });
  if (!res.ok) throw new Error(`Saving the report failed with status ${res.status}`);
  return id;
}

export type SavedReport = { lines: Line[]; current_monthly: number; optimised_monthly: number };

export async function getReport(id: string): Promise<SavedReport | null> {
  if (!isReportId(id)) return null;
  const res = await rest(`reports?id=eq.${id}&select=lines,current_monthly,optimised_monthly`);
  if (!res.ok) throw new Error(`Reading the report failed with status ${res.status}`);
  const rows = (await res.json()) as SavedReport[];
  return rows[0] ?? null;
}

export async function reportExists(id: string): Promise<boolean> {
  if (!isReportId(id)) return false;
  const res = await rest(`reports?id=eq.${id}&select=id`);
  if (!res.ok) throw new Error(`Reading the report failed with status ${res.status}`);
  return ((await res.json()) as unknown[]).length > 0;
}

export async function saveLead(lead: Lead) {
  const res = await rest("leads", {
    method: "POST",
    headers: { prefer: "return=minimal" },
    body: JSON.stringify({
      email: lead.email,
      company: lead.company,
      role: lead.role,
      spend_band: lead.spendBand,
      kind: lead.kind,
      wants_call: lead.wantsCall,
      report_id: lead.reportId,
    }),
  });
  if (!res.ok) throw new Error(`Saving the lead failed with status ${res.status}`);
}

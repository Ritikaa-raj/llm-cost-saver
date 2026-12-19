import { saveReport } from "../lib/db.server";
import { reportsPerDay, reportsPerIp } from "../lib/limiters.server";
import { parseLines } from "../lib/report";
import { clientIp } from "../lib/request.server";
import { summarise } from "../lib/summary";

// POST /api/report  with JSON { lines }  ->  { ok: true, id }
export async function action({ request }: { request: Request }) {
  if (request.method !== "POST") {
    return Response.json({ ok: false, error: "Use POST." }, { status: 405 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) {
    return Response.json({ ok: false, error: "Request too large." }, { status: 413 });
  }

  let raw: unknown;
  try {
    raw = ((await request.json()) as { lines?: unknown }).lines;
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const lines = parseLines(raw);
  if (!lines) return Response.json({ ok: false, error: "Invalid workload data." }, { status: 400 });

  if (!reportsPerIp.allow(clientIp(request)) || !reportsPerDay.allow("all")) {
    return Response.json(
      { ok: false, error: "Too many reports right now. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  try {
    const { current, optimised } = summarise(lines);
    const id = await saveReport(lines, current, optimised);
    return Response.json({ ok: true, id });
  } catch (err) {
    console.error("report: save failed:", err instanceof Error ? err.message : err);
    return Response.json(
      { ok: false, error: "We could not create a shareable link for this report." },
      { status: 503 },
    );
  }
}

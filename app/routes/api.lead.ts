import { getReport, saveLead } from "../lib/db.server";
import { sendReportEmail } from "../lib/email.server";
import { emailsPerDay, leadsPerIp } from "../lib/limiters.server";
import { parseLead } from "../lib/report";
import { clientIp, originOf } from "../lib/request.server";

// POST /api/lead  ->  saves the lead and, for a report, emails the link
export async function action({ request }: { request: Request }) {
  if (request.method !== "POST") {
    return Response.json({ ok: false, error: "Use POST." }, { status: 405 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > 5_000) {
    return Response.json({ ok: false, error: "Request too large." }, { status: 413 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = parseLead(raw);
  if (!parsed.ok) return Response.json({ ok: false, error: parsed.error }, { status: 400 });
  const { lead } = parsed;

  if (!leadsPerIp.allow(clientIp(request))) {
    return Response.json(
      { ok: false, error: "Too many sign-ups from your network. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  try {
    const report = await getReport(lead.reportId);
    if (!report) return Response.json({ ok: false, error: "Unknown report." }, { status: 400 });

    await saveLead(lead);

    const link = `${originOf(request)}/r/${lead.reportId}`;
    if (lead.kind === "price_alert") {
      return Response.json({
        ok: true,
        emailed: false,
        message: "Thanks. We will email you when prices change for your stack.",
      });
    }

    const annual = (report.current_monthly - report.optimised_monthly) * 12;
    const emailed = emailsPerDay.allow("all") ? await sendReportEmail(lead.email, link, annual) : false;
    return Response.json({
      ok: true,
      emailed,
      message: emailed
        ? "Done. We emailed you the report link."
        : "Saved. We could not send the email right now, but your report link is above.",
    });
  } catch (err) {
    console.error("lead: failed:", err instanceof Error ? err.message : err);
    return Response.json({ ok: false, error: "Something went wrong. Please try again." }, { status: 503 });
  }
}

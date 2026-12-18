import { runIntake } from "../lib/intake.server";

// POST /api/intake  with JSON { text: string }
export async function action({ request }: { request: Request }) {
  if (request.method !== "POST") {
    return Response.json({ ok: false, error: "Use POST." }, { status: 405 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) {
    return Response.json({ ok: false, error: "Request too large." }, { status: 413 });
  }

  let text: unknown;
  try {
    text = ((await request.json()) as { text?: unknown }).text;
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  const { status, body } = await runIntake(text, ip);
  return Response.json(body, { status });
}

// Server-only: calls the Gemini API. The API key never reaches the browser.
import { buildSystemPrompt, MAX_INPUT_CHARS, parseIntakeResponse, type IntakeLine } from "./intake";
import { createLimiter } from "./limits";

export type IntakeResponse = { ok: true; lines: IntakeLine[] } | { ok: false; error: string };

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const TIMEOUT_MS = 20_000;
const MAX_OUTPUT_TOKENS = 1024;

// Abuse limits. See ARCHITECTURE.md for what happens when a limit is hit.
const perIp = createLimiter(8, 10 * 60 * 1000); // 8 requests per IP per 10 minutes
const perDay = createLimiter(300, 24 * 60 * 60 * 1000); // 300 LLM calls per day in total

const USE_FORM = " Please fill in the form below instead.";

function fail(status: number, error: string) {
  return { status, body: { ok: false, error } as IntakeResponse };
}

async function askGemini(apiKey: string, text: string): Promise<string> {
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
    contents: [{ role: "user", parts: [{ text: `<workload>\n${text}\n</workload>` }] }],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      responseMimeType: "application/json",
    },
  });

  // One retry for short-lived errors (busy or rate limited). A timeout is not retried.
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );

    if (res.ok) {
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const parts = data.candidates?.[0]?.content?.parts ?? [];
      return parts.map((p) => p.text ?? "").join("");
    }

    const detail = (await res.text()).slice(0, 200);
    if (attempt === 0 && [429, 500, 503].includes(res.status)) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      continue;
    }
    throw new Error(`Gemini returned status ${res.status}: ${detail}`);
  }
  throw new Error("Gemini did not answer");
}

export async function runIntake(rawText: unknown, ip: string) {
  const text = typeof rawText === "string" ? rawText.trim() : "";
  if (!text) return fail(400, "Please describe your workload first.");
  if (text.length > MAX_INPUT_CHARS) {
    return fail(400, `That is too long (max ${MAX_INPUT_CHARS} characters).` + USE_FORM);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail(503, "The AI helper is not set up." + USE_FORM);

  if (!perIp.allow(ip)) {
    return fail(429, "Too many requests from your network. Please wait a few minutes." + USE_FORM);
  }
  if (!perDay.allow("all")) {
    return fail(429, "The AI helper has reached its daily limit." + USE_FORM);
  }

  let answer: string;
  try {
    answer = await askGemini(apiKey, text);
  } catch (err) {
    // Log the reason, never the key or the user's text
    console.error("intake: model call failed:", err instanceof Error ? err.message : err);
    return fail(502, "The AI helper did not answer in time." + USE_FORM);
  }

  const result = parseIntakeResponse(answer);
  if (!result.ok) {
    console.error("intake: invalid model output:", result.error);
    const message =
      result.error === "no workload found"
        ? "We could not find a workload in that text."
        : "The AI answer did not pass our checks, so we ignored it.";
    return fail(422, message + USE_FORM);
  }
  return { status: 200, body: result as IntakeResponse };
}

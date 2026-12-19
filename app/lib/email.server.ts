// Server-only: sends the report link with Resend.
// Without a verified domain Resend only delivers to the account owner's own address.
// To send to anyone, verify a domain and set RESEND_FROM (see README).
const DEFAULT_FROM = "LLM Cost Saver <onboarding@resend.dev>";

export async function sendReportEmail(to: string, link: string, annualSavings: number): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const savings = `$${Math.round(annualSavings).toLocaleString("en-US")}`;
  const text =
    `Your LLM savings report is ready.\n\n` +
    `Estimated savings: about ${savings} a year at list prices.\n` +
    `View the full report: ${link}\n\n` +
    `This is an estimate based on public list prices. Check it against your real bill before you change anything.`;
  const html =
    `<p>Your LLM savings report is ready.</p>` +
    `<p>Estimated savings: <strong>about ${savings} a year</strong> at list prices.</p>` +
    `<p><a href="${link}">View the full report</a></p>` +
    `<p style="color:#555">This is an estimate based on public list prices. Check it against your real bill before you change anything.</p>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || DEFAULT_FROM,
        to: [to],
        subject: "Your LLM savings report",
        text,
        html,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("email: Resend returned status", res.status, (await res.text()).slice(0, 200));
    }
    return res.ok;
  } catch (err) {
    console.error("email: sending failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

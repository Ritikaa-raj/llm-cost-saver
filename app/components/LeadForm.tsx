import { useState, type FormEvent } from "react";
import { ROLES, SPEND_BANDS } from "../lib/report";

const fieldClass = "mt-1 block w-full rounded border border-gray-300 bg-white p-2 text-gray-900";

type Props = { reportId: string; mode: "report" | "alert" };

export default function LeadForm({ reportId, mode }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const isAlert = mode === "alert";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget); // read before any await
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          reportId,
          kind: isAlert ? "price_alert" : "report",
          email: form.get("email"),
          company: form.get("company"),
          role: form.get("role"),
          spendBand: form.get("spendBand"),
          wantsCall: form.get("wantsCall") === "on",
        }),
        signal: AbortSignal.timeout(20000),
      });
      const data = await res.json();
      setStatus(data?.ok ? "done" : "error");
      setMessage(data?.ok ? data.message : (data?.error ?? "Something went wrong. Please try again."));
    } catch {
      setStatus("error");
      setMessage("We could not send that. Please try again.");
    }
  }

  return (
    <section id="lead-form" aria-labelledby="lead-title" className="mt-10 rounded-lg border border-gray-300 p-4">
      <h3 id="lead-title" className="text-xl font-semibold">
        {isAlert ? "Tell me when prices drop for my stack" : "Get this report by email"}
      </h3>
      <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
        {isAlert
          ? "Your setup is already efficient. Leave your email and we will write to you if prices change."
          : "We email you the link. We only use your details to send the report and to follow up if you ask."}
      </p>

      {status === "done" ? (
        <p role="status" className="mt-4 font-semibold">{message}</p>
      ) : (
        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            Email
            <input type="email" name="email" required maxLength={254} autoComplete="email" className={fieldClass} />
          </label>

          {!isAlert && (
            <>
              <label>
                Company (optional)
                <input type="text" name="company" maxLength={100} autoComplete="organization" className={fieldClass} />
              </label>
              <label>
                Your role (optional)
                <select name="role" defaultValue="" className={fieldClass}>
                  <option value="">Choose a role</option>
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              </label>
              <label className="sm:col-span-2">
                Monthly LLM spend (optional)
                <select name="spendBand" defaultValue="" className={fieldClass}>
                  <option value="">Choose a range</option>
                  {SPEND_BANDS.map((b) => <option key={b}>{b}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2 sm:col-span-2">
                <input type="checkbox" name="wantsCall" />
                I would like Meterline to contact me about capturing these savings
              </label>
            </>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={status === "sending"}
              className="rounded bg-green-700 px-4 py-2 text-white disabled:opacity-60"
            >
              {status === "sending" ? "Sending..." : isAlert ? "Notify me" : "Email me the report"}
            </button>
            {status === "error" && (
              <p role="alert" className="mt-2 text-red-800 dark:text-red-300">{message}</p>
            )}
          </div>
        </form>
      )}
    </section>
  );
}

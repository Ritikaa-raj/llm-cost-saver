import { useState } from "react";
import LeadForm from "./LeadForm";
import { monthlyCost, optimise, routingSaving, type Line } from "../lib/engine";
import { MODELS } from "../lib/models";
import { tierOf } from "../lib/tiers";

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0 });

const LEVERS = [
  { key: "downgrade", label: "Cheaper model" },
  { key: "caching", label: "Prompt caching" },
  { key: "batch", label: "Batch pricing" },
  { key: "committed", label: "Committed capacity (assumed 20% off)" },
] as const;

const TIER_NAMES = ["not rated", "basic", "good", "frontier"];
const MIN_TIER = { frontier: 3, good: 2, cheapest: 1 };

function ShareLink({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  const url = `${typeof window === "undefined" ? "" : window.location.origin}/r/${id}`;

  return (
    <div className="mt-6 rounded-lg border border-gray-300 p-4">
      <label htmlFor="share-link" className="font-semibold">Share this report</label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input id="share-link" readOnly value={url}
          className="min-w-0 flex-1 rounded border border-gray-300 bg-white p-2 text-gray-900" />
        <button type="button" className="rounded bg-blue-700 px-4 py-2 text-white"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}>
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
      <p className="mt-2 text-sm">Anyone with the link can see the workloads and results. Your email is never shown.</p>
    </div>
  );
}

type ResultsProps = { lines: Line[]; reportId?: string | null; reportError?: string };

export default function Results({ lines, reportId, reportError }: ResultsProps) {
  const results = lines.map((line) => ({
    line,
    result: optimise(line, MODELS, tierOf),
    routing: routingSaving(line, MODELS, tierOf),
  }));
  const current = results.reduce((sum, r) => sum + r.result.current, 0);
  const final = results.reduce((sum, r) => sum + r.result.final, 0);
  const saving = current - final;
  const levers = LEVERS.map((lever) => ({
    ...lever,
    value: results.reduce((sum, r) => sum + r.result.levers[lever.key], 0),
  }));
  const biggest = Math.max(1, ...levers.map((l) => l.value));

  return (
    <section aria-labelledby="results-title" className="mt-10">
      <h2 id="results-title" className="text-2xl font-bold">Your savings report</h2>

      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        {[
          ["Current monthly spend", money(current)],
          ["Optimised monthly spend", money(final)],
          ["Annual savings", money(saving * 12)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-gray-300 p-4">
            <dt className="text-sm">{label}</dt>
            <dd className="mt-1 text-3xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm">
        Estimates based on list prices. The optimised figure includes an assumed 20% committed capacity discount.
      </p>

      {saving > 1000 && (
        <div className="mt-4 rounded-lg bg-blue-800 p-4 text-white">
          <p className="text-lg font-semibold">
            You could save over $1,000 a month. Meterline can help you capture it with committed capacity and smart routing.
          </p>
          {reportId && (
            <a href="#lead-form" className="mt-3 inline-block rounded bg-white px-4 py-2 font-semibold text-blue-900">
              Talk to Meterline
            </a>
          )}
        </div>
      )}
      {saving < 50 && (
        <p className="mt-4 rounded-lg border border-gray-300 p-4">
          Your setup is already efficient. There is little to gain by switching right now.
          {reportId && " You can sign up below to hear when prices drop."}
        </p>
      )}

      <h3 className="mt-8 text-xl font-semibold">Where the savings come from</h3>
      <ul className="mt-3 space-y-3">
        {levers.map((lever) => (
          <li key={lever.key}>
            <div className="flex justify-between gap-4">
              <span>{lever.label}</span>
              <span>{money(lever.value)} / month</span>
            </div>
            <div aria-hidden="true" className="mt-1 h-3 rounded bg-gray-500/30">
              <div className="h-3 rounded bg-blue-600"
                style={{ width: `${(Math.max(0, lever.value) / biggest) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>

      {results.map(({ line, result, routing }, index) => {
        const options = MODELS.filter((m) => tierOf(m.id, line.task) >= MIN_TIER[line.quality])
          .map((m) => ({ model: m, cost: monthlyCost(line, m, true, true) }))
          .sort((a, b) => a.cost - b.cost)
          .slice(0, 3);
        const switched = result.best.id !== line.modelId;

        return (
          <article key={index} className="mt-8 rounded-lg border border-gray-300 p-4">
            <h3 className="text-xl font-semibold">Workload {index + 1}: {line.task}</h3>
            <p className="mt-2">
              {line.modelId} ({money(result.current)}) → <strong>{result.best.id}</strong> ({money(result.final)})
            </p>
            <p>Saves {money(result.current - result.final)} a month.</p>
            <p className="mt-2">
              {switched
                ? `${result.best.id} is the lowest cost option that meets your quality bar for ${line.task}.`
                : "Your current model is already the best fit, so the savings come from pricing levers."}
            </p>
            {routing > 0 && (
              <p className="mt-2 text-sm">
                Alternative: send 60% of easy requests to a cheaper model and keep the rest, saving about{" "}
                {money(routing)} a month at list price. This is not added to the total above.
              </p>
            )}

            <table className="mt-4 w-full text-left text-sm">
              <caption className="text-left font-semibold">Top options (with caching and batch, before the 20% discount)</caption>
              <thead>
                <tr><th scope="col">Model</th><th scope="col">Per month</th><th scope="col">Quality</th><th scope="col">Trade-off</th></tr>
              </thead>
              <tbody>
                {options.map(({ model, cost }) => (
                  <tr key={model.id} className="border-t border-gray-500/40">
                    <th scope="row" className="py-2 pr-2 font-normal">{model.id}</th>
                    <td className="pr-2">{money(cost)}</td>
                    <td className="pr-2">{TIER_NAMES[tierOf(model.id, line.task)]}</td>
                    <td>
                      {model.id === line.modelId
                        ? "Your current model"
                        : tierOf(model.id, line.task) < tierOf(line.modelId, line.task)
                          ? "Lower benchmark tier, test before switching"
                          : "Same or higher benchmark tier"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        );
      })}

      {reportId && <ShareLink id={reportId} />}
      {reportError && <p role="status" className="mt-6 text-sm">{reportError}</p>}
      {reportId && <LeadForm reportId={reportId} mode={saving < 50 ? "alert" : "report"} />}
    </section>
  );
}

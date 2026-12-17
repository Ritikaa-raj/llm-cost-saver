import { useEffect, useState } from "react";
import type { Route } from "./+types/home";
import { MODELS, PROVIDERS } from "../lib/models";
import Results from "../components/Results";
import type { Line, Quality } from "../lib/engine";
import type { Task } from "../lib/tiers";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "LLM Cost Saver" },
    { name: "description", content: "Find out how much you can save on your LLM bill." },
  ];
}

const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
const QUALITIES = [
  { value: "frontier", label: "Must stay frontier" },
  { value: "good", label: "Good enough is fine" },
  { value: "cheapest", label: "Cheapest that works" },
];

const NUMBER_FIELDS = [
  { key: "requests", label: "Requests per month", max: undefined },
  { key: "inTokens", label: "Input tokens per request", max: undefined },
  { key: "outTokens", label: "Output tokens per request", max: undefined },
  { key: "repeatedPercent", label: "Repeated prefix %", max: 100 },
  { key: "batchPercent", label: "Can wait 24 hours %", max: 100 },
] as const;

type NumberKey = (typeof NUMBER_FIELDS)[number]["key"];

type WorkloadLine = Record<NumberKey, number> & {
  id: string;
  provider: string;
  modelId: string;
  task: string;
  quality: string;
};

const STORAGE_KEY = "workload-lines-v2";

function newLine(id: string): WorkloadLine {
  return {
    id,
    provider: "OpenAI",
    modelId: MODELS[0].id,
    task: "chat",
    quality: "good",
    requests: 10000,
    inTokens: 1000,
    outTokens: 300,
    repeatedPercent: 0,
    batchPercent: 0,
  };
}

const inputClass =
  "mt-1 block w-full rounded border border-gray-300 bg-white p-2 text-gray-900";

export default function Home() {
  const [lines, setLines] = useState<WorkloadLine[]>([newLine("first")]);
  const [loaded, setLoaded] = useState(false);

  // Restore saved data on page load
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      const valid = Array.isArray(saved)
        ? saved.filter((l) => MODELS.some((m) => m.id === l?.modelId))
        : [];
      if (valid.length > 0) setLines(valid);
    } catch {
      // keep the default form if saved data is invalid
    }
    setLoaded(true);
  }, []);

  // Save on every change
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // the form still works if storage is unavailable
    }
  }, [lines, loaded]);

  function update(id: string, changes: Partial<WorkloadLine>) {
    setLines((old) => old.map((l) => (l.id === id ? { ...l, ...changes } : l)));
  }

  const [showResults, setShowResults] = useState(false);

  const engineLines: Line[] = lines.map((l) => ({
    modelId: l.modelId,
    requests: l.requests,
    inTokens: l.inTokens,
    outTokens: l.outTokens,
    task: l.task as Task,
    quality: l.quality as Quality,
    repeatedShare: l.repeatedPercent / 100,
    batchShare: l.batchPercent / 100,
  }));

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-3xl font-bold">LLM Cost Saver</h1>
      <p className="mt-2">Tell us about your workload and see how much you could save.</p>

      {lines.map((line, index) => (
        <fieldset key={line.id} className="mt-6 rounded-lg border border-gray-300 p-4">
          <legend className="px-2 font-semibold">Workload {index + 1}</legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              Provider
              <select className={inputClass} value={line.provider}
                onChange={(e) => update(line.id, {
                  provider: e.target.value,
                  modelId: MODELS.find((m) => m.provider === e.target.value)!.id,
                })}>
                {PROVIDERS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>

            <label>
              Model
              <select className={inputClass} value={line.modelId}
                onChange={(e) => update(line.id, { modelId: e.target.value })}>
                {MODELS.filter((m) => m.provider === line.provider).map((m) => (
                  <option key={m.id} value={m.id}>{m.id} ({m.size})</option>
                ))}
              </select>
            </label>

            <label>
              Task type
              <select className={inputClass} value={line.task}
                onChange={(e) => update(line.id, { task: e.target.value })}>
                {TASKS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>

            <label>
              Quality
              <select className={inputClass} value={line.quality}
                onChange={(e) => update(line.id, { quality: e.target.value })}>
                {QUALITIES.map((q) => (
                  <option key={q.value} value={q.value}>{q.label}</option>
                ))}
              </select>
            </label>

            {NUMBER_FIELDS.map((field) => (
              <label key={field.key}>
                {field.label}
                <input type="number" min={0} max={field.max} className={inputClass}
                  value={line[field.key]}
                  onChange={(e) => {
                    const n = Math.max(0, Number(e.target.value));
                    update(line.id, { [field.key]: Math.min(n, field.max ?? n) });
                  }} />
              </label>
            ))}
          </div>

          {lines.length > 1 && (
            <button type="button" className="mt-4 underline"
              onClick={() => setLines((old) => old.filter((l) => l.id !== line.id))}>
              Remove workload {index + 1}
            </button>
          )}
        </fieldset>
      ))}

      <button type="button" className="mt-4 rounded bg-blue-700 px-4 py-2 text-white"
        onClick={() => setLines((old) => [...old, newLine(crypto.randomUUID())])}>
        Add line
      </button>
      <button type="button" className="mt-4 ml-3 rounded bg-green-700 px-4 py-2 text-white"
        onClick={() => setShowResults(true)}>
        Show my savings
      </button>

      {showResults && <Results lines={engineLines} />}
    </main>
  );
}

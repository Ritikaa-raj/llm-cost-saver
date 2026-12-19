import { useEffect, useState } from "react";
import type { Route } from "./+types/home";
import { MODELS, PROVIDERS } from "../lib/models";
import Results from "../components/Results";
import type { Line, Quality } from "../lib/engine";
import type { Task } from "../lib/tiers";
import { MAX_INPUT_CHARS, type FieldName, type IntakeLine } from "../lib/intake";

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
  inferred?: FieldName[]; // fields guessed by the AI intake, until the user edits them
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
const inferredClass = "border-amber-600 bg-amber-50";

function InferredTag() {
  return (
    <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">
      inferred
    </span>
  );
}

function toWorkloadLine(l: IntakeLine): WorkloadLine {
  return {
    ...l,
    id: crypto.randomUUID(),
    provider: MODELS.find((m) => m.id === l.modelId)?.provider ?? PROVIDERS[0],
  };
}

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

  // Editing a field removes its "inferred" mark
  function update(id: string, changes: Partial<WorkloadLine>) {
    setShowResults(false); // the saved report would no longer match the form
    setLines((old) =>
      old.map((l) =>
        l.id === id
          ? { ...l, ...changes, inferred: l.inferred?.filter((f) => !(f in changes)) }
          : l,
      ),
    );
  }

  const [showResults, setShowResults] = useState(false);
  const [reportId, setReportId] = useState<string | null>(null);
  const [reportError, setReportError] = useState("");

  const [intakeText, setIntakeText] = useState("");
  const [intakeStatus, setIntakeStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [intakeMessage, setIntakeMessage] = useState("");

  // Sends the text to our server. If anything fails, the manual form below still works.
  async function fillFromText() {
    if (!intakeText.trim()) {
      setIntakeStatus("error");
      setIntakeMessage("Please describe your workload first.");
      return;
    }
    setIntakeStatus("loading");
    setIntakeMessage("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: intakeText }),
        signal: AbortSignal.timeout(35000),
      });
      const data = await res.json();
      if (data?.ok && Array.isArray(data.lines)) {
        setLines((data.lines as IntakeLine[]).map(toWorkloadLine));
        setShowResults(false);
        setIntakeStatus("done");
        setIntakeMessage(
          "Review the workloads below. Fields marked inferred were guessed, so please check them. Edit anything, then click Show my savings.",
        );
      } else {
        setIntakeStatus("error");
        setIntakeMessage(
          typeof data?.error === "string"
            ? data.error
            : "Something went wrong. Please fill in the form below instead.",
        );
      }
    } catch {
      setIntakeStatus("error");
      setIntakeMessage("We could not reach the AI helper. Please fill in the form below instead.");
    }
  }

  const isInferred = (line: WorkloadLine, field: FieldName) => line.inferred?.includes(field);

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

  // Shows the results at once, then saves a snapshot so the report can be shared
  async function showSavings() {
    setShowResults(true);
    setReportId(null);
    setReportError("");
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines: engineLines }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await res.json();
      if (data?.ok) setReportId(data.id);
      else setReportError(data?.error ?? "We could not create a shareable link for this report.");
    } catch {
      setReportError("We could not create a shareable link for this report.");
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-3xl font-bold">LLM Cost Saver</h1>
      <p className="mt-2">Tell us about your workload and see how much you could save.</p>

      <section className="mt-6 rounded-lg border border-gray-300 p-4">
        <h2 className="font-semibold">Describe your workload in plain English</h2>
        <label className="mt-2 block text-sm text-gray-700 dark:text-gray-300" htmlFor="intake-text">
          For example: how you use the model, how many requests, and roughly how long they are.
        </label>
        <textarea
          id="intake-text"
          rows={4}
          maxLength={MAX_INPUT_CHARS}
          className={inputClass}
          placeholder="We run a support chatbot on gpt-6.2-sol, about 40,000 conversations a month, roughly 1,500 tokens in and 400 out. Most of the system prompt is the same every time."
          value={intakeText}
          onChange={(e) => setIntakeText(e.target.value)}
        />
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="rounded bg-purple-800 px-4 py-2 text-white disabled:opacity-60"
            disabled={intakeStatus === "loading"}
            onClick={fillFromText}
          >
            {intakeStatus === "loading" ? "Reading..." : "Fill the form for me"}
          </button>
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {intakeText.length}/{MAX_INPUT_CHARS}
          </span>
        </div>
        <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
          Your text is sent to Google's Gemini API to read it. Please do not include secrets.
        </p>
        <p
          role="status"
          className={`mt-2 text-sm ${intakeStatus === "error" ? "text-red-800 dark:text-red-300" : "text-gray-900 dark:text-gray-100"}`}
        >
          {intakeMessage}
        </p>
      </section>

      {lines.map((line, index) => (
        <fieldset key={line.id} className="mt-6 rounded-lg border border-gray-300 p-4">
          <legend className="px-2 font-semibold">Workload {index + 1}</legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              Provider
              {isInferred(line, "modelId") && <InferredTag />}
              <select
                className={`${inputClass} ${isInferred(line, "modelId") ? inferredClass : ""}`}
                value={line.provider}
                onChange={(e) => update(line.id, {
                  provider: e.target.value,
                  modelId: MODELS.find((m) => m.provider === e.target.value)!.id,
                })}>
                {PROVIDERS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>

            <label>
              Model
              {isInferred(line, "modelId") && <InferredTag />}
              <select
                className={`${inputClass} ${isInferred(line, "modelId") ? inferredClass : ""}`}
                value={line.modelId}
                onChange={(e) => update(line.id, { modelId: e.target.value })}>
                {MODELS.filter((m) => m.provider === line.provider).map((m) => (
                  <option key={m.id} value={m.id}>{m.id} ({m.size})</option>
                ))}
              </select>
            </label>

            <label>
              Task type
              {isInferred(line, "task") && <InferredTag />}
              <select
                className={`${inputClass} ${isInferred(line, "task") ? inferredClass : ""}`}
                value={line.task}
                onChange={(e) => update(line.id, { task: e.target.value })}>
                {TASKS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>

            <label>
              Quality
              {isInferred(line, "quality") && <InferredTag />}
              <select
                className={`${inputClass} ${isInferred(line, "quality") ? inferredClass : ""}`}
                value={line.quality}
                onChange={(e) => update(line.id, { quality: e.target.value })}>
                {QUALITIES.map((q) => (
                  <option key={q.value} value={q.value}>{q.label}</option>
                ))}
              </select>
            </label>

            {NUMBER_FIELDS.map((field) => (
              <label key={field.key}>
                {field.label}
                {isInferred(line, field.key) && <InferredTag />}
                <input type="number" min={0} max={field.max}
                  className={`${inputClass} ${isInferred(line, field.key) ? inferredClass : ""}`}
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
              onClick={() => {
                setShowResults(false);
                setLines((old) => old.filter((l) => l.id !== line.id));
              }}>
              Remove workload {index + 1}
            </button>
          )}
        </fieldset>
      ))}

      <button type="button" className="mt-4 rounded bg-blue-700 px-4 py-2 text-white"
        onClick={() => {
          setShowResults(false);
          setLines((old) => [...old, newLine(crypto.randomUUID())]);
        }}>
        Add line
      </button>
      <button type="button" className="mt-4 ml-3 rounded bg-green-700 px-4 py-2 text-white"
        onClick={showSavings}>
        Show my savings
      </button>

      {showResults && (
        <Results lines={engineLines} reportId={reportId} reportError={reportError} />
      )}
    </main>
  );
}

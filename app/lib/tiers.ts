// Sources and reasoning: MODEL_TIERS.md
export type Task = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type Tier = 0 | 1 | 2 | 3; // 3 = frontier, 0 = not recommended

// Artificial Analysis Intelligence Index, checked 2026-12-17. null = no score found.
export const SCORES: Record<string, number | null> = {
  "gpt-6.3-astra": 64,
  "gpt-6.2-sol": 57,
  "gpt-6-luna": 28,
  "claude-opus-5-5": 59,
  "claude-sonnet-5-5": 55,
  "claude-haiku-5-5": 37,
  "gemini-4-carbon": 60,
  "gemini-4-hydrogen": 54,
  "gemini-3.5-flash-lite": 12,
  "mistral-large-4-0": 26,
  "mistral-small-2603": 4,
  "ministral-3-8b-25-12": null,
  "deepseek-v4-pro": 23,
  "deepseek-flash": 41,
  "openai/gpt-oss-120b": 4,
  "openai/gpt-oss-20b": null,
  "qwen/qwen3.8-27b": null,
};

// Minimum score for tiers 1, 2 and 3
const THRESHOLDS: Record<Task, [number, number, number]> = {
  classification: [4, 20, 50],
  chat: [4, 25, 50],
  summarisation: [4, 25, 50],
  rag: [4, 25, 50],
  code: [20, 35, 55],
  agentic: [20, 35, 55],
};

export function tierOf(modelId: string, task: Task): Tier {
  const score = SCORES[modelId];
  if (score == null) return 0;
  return THRESHOLDS[task].filter((min) => score >= min).length as Tier;
}

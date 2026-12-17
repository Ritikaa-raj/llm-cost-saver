// Prices are USD per 1M tokens. Sources: PRICING_SOURCES.md
export type Model = {
  id: string;
  provider: string;
  size: "flagship" | "mid" | "small";
  inPerM: number;
  outPerM: number;
  cacheReadPerM: number;
  cacheWritePerM: number;
  batchDiscount: number; // 0 to 1
};

export const MODELS: Model[] = [
  { id: "gpt-6.3-astra", provider: "OpenAI", size: "flagship", inPerM: 8, outPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 10, batchDiscount: 0.5 },
  { id: "gpt-6.2-sol", provider: "OpenAI", size: "mid", inPerM: 2, outPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5 },
  { id: "gpt-6-luna", provider: "OpenAI", size: "small", inPerM: 0.1, outPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5 },
  { id: "claude-opus-5-5", provider: "Anthropic", size: "flagship", inPerM: 4, outPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 5, batchDiscount: 0.5 },
  { id: "claude-sonnet-5-5", provider: "Anthropic", size: "mid", inPerM: 2, outPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5 },
  { id: "claude-haiku-5-5", provider: "Anthropic", size: "small", inPerM: 0.1, outPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5 },
  { id: "gemini-4-argon", provider: "Google", size: "flagship", inPerM: 4, outPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 4, batchDiscount: 0.5 },
  { id: "gemini-3.8-flash", provider: "Google", size: "mid", inPerM: 0.75, outPerM: 3.75, cacheReadPerM: 0.075, cacheWritePerM: 0.75, batchDiscount: 0.5 },
  { id: "gemini-3.5-flash-lite", provider: "Google", size: "small", inPerM: 0.3, outPerM: 2.5, cacheReadPerM: 0.03, cacheWritePerM: 0.3, batchDiscount: 0.5 },
  { id: "mistral-large-4-0", provider: "Mistral", size: "flagship", inPerM: 0.7, outPerM: 2.1, cacheReadPerM: 0.07, cacheWritePerM: 0.7, batchDiscount: 0.5 },
  { id: "mistral-small-2603", provider: "Mistral", size: "mid", inPerM: 0.15, outPerM: 0.6, cacheReadPerM: 0.15, cacheWritePerM: 0.15, batchDiscount: 0.5 },
  { id: "ministral-3-8b-25-12", provider: "Mistral", size: "small", inPerM: 0.15, outPerM: 0.15, cacheReadPerM: 0.15, cacheWritePerM: 0.15, batchDiscount: 0.5 },
  { id: "deepseek-v4-pro", provider: "DeepSeek", size: "flagship", inPerM: 1.32, outPerM: 3.96, cacheReadPerM: 0.044, cacheWritePerM: 1.32, batchDiscount: 0 },
  { id: "deepseek-flash", provider: "DeepSeek", size: "small", inPerM: 0.3, outPerM: 1.2, cacheReadPerM: 0.006, cacheWritePerM: 0.3, batchDiscount: 0 },
  { id: "openai/gpt-oss-120b", provider: "Groq", size: "flagship", inPerM: 0.33, outPerM: 0.71, cacheReadPerM: 0.33, cacheWritePerM: 0.33, batchDiscount: 0.5 },
  { id: "qwen/qwen3.8-27b", provider: "Groq", size: "mid", inPerM: 0.8, outPerM: 4.0, cacheReadPerM: 0.8, cacheWritePerM: 0.8, batchDiscount: 0.5 },
  { id: "openai/gpt-oss-20b", provider: "Groq", size: "small", inPerM: 0.17, outPerM: 0.36, cacheReadPerM: 0.17, cacheWritePerM: 0.17, batchDiscount: 0.5 },
];

export const PROVIDERS = [...new Set(MODELS.map((m) => m.provider))];

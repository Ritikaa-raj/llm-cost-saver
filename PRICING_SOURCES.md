# Pricing sources

## OpenAI

- gpt-6.3-astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-6.2-sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-6-luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Batch: 50% discount — https://developers.openai.com/api/docs/pricing — checked 2026-12-17

## Anthropic

- claude-opus-5-5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- claude-sonnet-5-5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- claude-haiku-5-5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Batch: 50% discount — https://platform.claude.com/docs/en/models/sonnet-5-5/overview — checked 2026-12-17

## Google

- gemini-4-carbon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Prompt caching: write $4 / read $0.2 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- gemini-4-hydrogen: input $1.5 / output $7.5 per 1M tokens — https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/ — checked 2026-12-17
- Prompt caching: no listed discount used — https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/ — checked 2026-12-17
- gemini-3.5-flash-lite: input $0.3 / output $2.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Prompt caching: write $0.3 / read $0.03 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Batch: 50% discount — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17

## Mistral

- mistral-large-4-0: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Prompt caching: write $0.7 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- mistral-small-2603: input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Prompt caching: no listed discount used — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- ministral-3-8b-25-12: input $0.15 / output $0.15 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Prompt caching: no listed discount used — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Batch: 50% discount — https://mistral.ai/cloud/inference/ — checked 2026-12-17

## DeepSeek

- deepseek-v4-pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- Prompt caching: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- deepseek-flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- Prompt caching: write $0.3 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- Batch: no discount listed — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17

## Groq

- openai/gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Prompt caching: no listed discount used — https://console.groq.com/docs/models — checked 2026-12-17
- qwen/qwen3.8-27b: input $0.8 / output $4.0 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Prompt caching: no listed discount used — https://console.groq.com/docs/models — checked 2026-12-17
- openai/gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Prompt caching: no listed discount used — https://console.groq.com/docs/models — checked 2026-12-17
- Batch: 50% discount — https://console.groq.com/docs/prompt-caching — checked 2026-12-17

## Assumptions

- DeepSeek: peak-hour rates are used. Off-peak rates are half. Only two models are listed, so there is no mid tier.
- Google: cache storage fees are not included. No cached price was confirmed for Gemini 4 Hydrogen, so none is applied.
- Groq: Llama models show Contact Sales, so gpt-oss and Qwen are used as hosted open-weight models. Calling Qwen the mid tier is a judgement call.
- Anthropic: Claude Haiku 5.5 rates apply to prompts up to 100,000 tokens.
- OpenAI: short-context rates and 30-minute cache writes.

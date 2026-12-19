# LLM Cost Saver

LLM Cost Saver shows a team how much they could save on their LLM bill. Describe your workload in plain English or fill in a form, and get a clear plan with the savings, the reason for each change and a link you can share.

**Live app:** https://llm-cost-saver.vercel.app
**Demo video:** <add the video link here>

## Screenshots

![The form with the plain-English box](docs/screenshots/form.png)
![The share image that shows in link previews](docs/screenshots/share-image.png)
![A shared report page with the savings chart](docs/screenshots/report.png)

Lighthouse on the live site, mobile, 19 Dec 2026: Performance 90, Accessibility 100, Best Practices 100, SEO 100 ([screenshot](docs/screenshots/lighthouse.png)). Scores vary a little between runs.

## What it does

- **Form and plain-English intake.** Six providers, three sizes each, six task types. Form state is kept after a reload. The AI reads your text, and its answer is checked in code before it fills the form. Guessed values are marked "inferred".
- **Cost engine.** No LLM. It applies a cheaper model, prompt caching, batch pricing and a committed capacity discount, in that order, so nothing is counted twice. See [MODEL_TIERS.md](MODEL_TIERS.md) and [PRICING_SOURCES.md](PRICING_SOURCES.md).
- **Results, lead capture and sharing.** Savings, a chart of each lever, top three options per workload, an email form, and a public link with a share image.

## Quick start

You need Node 22 or newer.

```bash
git clone https://github.com/Ritikaa-raj/llm-cost-saver.git
cd llm-cost-saver
npm install
cp .env.example .env   # then fill in the values below
npm run dev            # http://localhost:5173
```

| Variable | What it is |
| --- | --- |
| `GEMINI_API_KEY` | Key from Google AI Studio. Needed for the plain-English intake |
| `GEMINI_MODEL` | Optional. Default `gemini-3.5-flash-lite` |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Supabase secret (service role) key. Server only |
| `RESEND_API_KEY` | Resend API key, for the report email |
| `RESEND_FROM` | Optional sender, for example `Reports <hello@yourdomain.com>`. Needs a verified domain |
| `PUBLIC_URL` | The public address of the site, used in email links |

Create the tables once by running [supabase/schema.sql](supabase/schema.sql) in the Supabase SQL Editor.

Other commands: `npm test`, `npm run lint`, `npm run typecheck`.

Without a Gemini key the app still works: the plain-English box shows a message and the form is used. Without Supabase there are no share links or leads.

## Decisions

1. **Routing is shown, not added.** Sending easy requests to a cheaper model needs a guess about how many requests are easy (we assume 60%). Adding it to the headline would count some savings twice, so it is shown as a separate alternative.
2. **A flat 20% for committed capacity.** Real discounts vary by provider and contract. A flat, visible assumption is better than a number that looks exact and is not.
3. **A hand-written validator instead of a schema library.** The AI answer is checked in about 80 lines of code with no extra package. A library such as zod would be shorter to extend, but this keeps the project small.
4. **A free-tier LLM key with limits in code.** The Google free tier cannot spend money, which is a hard cap. The cost is a low quota, so the app also has its own daily cap and always falls back to the manual form.
5. **In-memory rate limits.** They need no extra service and are enough for one instance. With many instances they only slow abuse down. [ARCHITECTURE.md](ARCHITECTURE.md) says how to replace them.

## Known limits

- **Email.** Resend only delivers to the account owner's own address until a domain is verified. Saved leads are never lost. If the email cannot be sent, the user is told, and the report link is on the page.
- **Prices.** They are list prices, checked on the dates in [PRICING_SOURCES.md](PRICING_SOURCES.md). They change often. Check them before relying on a number.
- **Quality tiers.** They come from one public index and thresholds we chose. See [MODEL_TIERS.md](MODEL_TIERS.md).

## Project documents

[ARCHITECTURE.md](ARCHITECTURE.md) · [BUILD_LOG.md](BUILD_LOG.md) · [RETRO.md](RETRO.md) · [TESTS.md](TESTS.md) · [PROMPTS.md](PROMPTS.md) · [PRICING_SOURCES.md](PRICING_SOURCES.md) · [MODEL_TIERS.md](MODEL_TIERS.md) · [GTM.md](GTM.md) · [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) · [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) · [LANDING_COPY.md](LANDING_COPY.md) · [METRICS.md](METRICS.md)

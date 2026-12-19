# ARCHITECTURE

## Diagram

```mermaid
flowchart LR
  U[Browser] -->|plain-English text| I[/api/intake/]
  I -->|prompt + text| G[Gemini API]
  G -->|JSON| I
  I -->|validated lines| U
  U -->|workloads| R[/api/report/]
  R --> DB[(Supabase Postgres)]
  U -->|email, role, spend band| L[/api/lead/]
  L --> DB
  L -->|report link| E[Resend email]
  V[Visitor opens /r/id] --> P[Report page]
  P --> DB
  S[Social crawler] --> O[/r/id/og.png/]
  O --> DB
```

## Data flow

1. **Input.** The user fills the form, or writes a plain-English description. The text goes to `/api/intake`. The server calls Gemini, then checks the answer in code (`app/lib/intake.ts`). Only a valid answer reaches the form, and every guessed value is marked "inferred".
2. **Cost engine.** It runs in the browser with no network call. It is plain TypeScript (`app/lib/engine.ts`) with fixed prices (`app/lib/models.ts`), so the same input always gives the same output. No LLM is involved.
3. **Report.** When the user clicks Show my savings, the workloads are sent to `/api/report`, checked, and saved with the headline numbers. The response is a short random id. The report holds no email and no company.
4. **Lead.** After the results, the user can leave an email, an optional company, role and spend band. `/api/lead` saves the lead in a separate table, linked to the report id, and sends the report link by email. Under $50 a month savings, the form becomes a "tell me when prices drop" sign-up.
5. **Public page.** `/r/:id` loads the report from the database and shows the results. The page has Open Graph and Twitter tags. `/r/:id/og.png` draws the share image with the savings figure.

## Stack and why

| Part | Choice | Why |
| --- | --- | --- |
| App | React Router 8 (framework mode), React 19, TypeScript | One project for pages and server routes. Server code keeps the keys private |
| Styling | Tailwind 4 | Fast, small CSS |
| Hosting | Vercel | Deploys on every push to `main`, free for this size |
| Database | Supabase Postgres, called over its REST API with `fetch` | A real database for leads and reports, and no extra package |
| Email | Resend | Simple API. Without a verified domain it only sends to the account owner (see README) |
| LLM | Gemini `gemini-3.5-flash-lite` | Cheap and fast, and the free tier has a hard $0 spend |
| Share image | `@vercel/og` | Draws a PNG on the server with no browser |
| Checks | Vitest, ESLint, GitHub Actions | Lint, type check and tests on every push |

## How the LLM cost and delay are bounded

- The LLM is used in one place only: reading the plain-English text. Prices, tiers and savings never use it.
- Input is limited to 1,500 characters. Output is limited to 1,024 tokens. A call has a 20 second timeout and one retry on a busy or rate-limited answer.
- Per IP: 8 intake requests every 10 minutes.
- Overall: 300 LLM calls a day. When this cap is reached, the form shows "The AI helper has reached its daily limit" and the manual form keeps working.
- The key comes from the Google AI Studio free tier, which has no billing attached, so the real spend cannot go above $0. If Google refuses calls because of its own quota, the user sees the same fallback message.
- At about 1,000 tokens a call, one call costs roughly a tenth of a cent at paid list prices. The 300 call cap is well below the $5 a day limit.
- Any failure (timeout, limit, invalid answer) shows a clear message and leaves the manual form ready.

## What happens at 10,000 reports a day

Roughly 7 reports a minute on average, with bursts. What would break first, and the fix:

1. **Rate limits are in memory.** Each server instance counts on its own, so many instances let more traffic through. Fix: a shared counter in Redis (Upstash) or a Postgres table.
2. **Database size.** A report is about 1 KB, so 10,000 a day is about 10 MB a day. The free database (500 MB) would fill in around 50 days. Fix: delete reports nobody opened after 90 days, or move to a paid plan.
3. **Email.** The free email plan sends about 100 emails a day. Fix: verify a domain and move to a paid plan. Sending should also move to a queue so a slow email never slows the page.
4. **Share images.** Each image costs CPU on the first request. They are cached at the edge for a day (`s-maxage`), so a shared link is drawn once. Fix if needed: draw the image when the report is created and store it.
5. **LLM spend.** If every report used the AI intake, 10,000 calls would cost about $10 a day at paid prices. The daily cap would be raised together with a paid key and a billing limit.
6. **Public ids.** Ids are 48 random bits, so they are not guessable, but anyone with a link can read that report. That is by design.

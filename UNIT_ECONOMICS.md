# Unit economics

> Every input below is an assumption I chose for illustration, and I mark which ones. Replace them with measured values once there is traffic. Prices come from PRICING_SOURCES.md.

## 1. Cost of one intake call

The only paid variable cost is the plain-English intake, which uses `gemini-3.5-flash-lite` at $0.30 per 1M input tokens and $2.50 per 1M output tokens.

- Input: about 1,300 tokens (system prompt plus a 400-token description) is an assumption.
- Output: about 300 tokens of JSON is an assumption.

Input cost: 1,300 / 1,000,000 × $0.30 = $0.00039.
Output cost: 300 / 1,000,000 × $2.50 = $0.00075.
**Total: about $0.00114 per intake.**

The app currently runs on a free-tier key, so the real cost today is $0. The figure above is what it would cost on a paid key.

## 2. The cost ceiling is enforced in code

The app allows 300 intake calls a day. At $0.00114 each, the most it can spend is 300 × $0.00114 = **$0.34 a day**. The assignment limit is $5 a day, which would be about 4,400 calls, so the cap is far below the limit.

## 3. Variable cost per 1,000 visitors (assumed funnel)

| Step | Assumption | Count |
|---|---|---|
| Visitors | | 1,000 |
| Use plain-English intake | 40% | 400 |
| Create a result page | 30% of visitors | 300 |
| Leave an email | 15% of results | 45 |

- LLM: 400 × $0.00114 = $0.46.
- Email: 45 emails at an assumed $0.0004 each = $0.02.
- Database and hosting add no per-visit cost at free-tier volumes.

**Variable cost: about $0.48 per 1,000 visitors**, which is $0.011 per lead.

## 4. Fixed cost if the free tiers run out

Assumed list prices, to be checked: hosting $20, database $25, email $20 = **$65 a month**.

## 5. What a lead is worth (Meterline side, assumed)

- 20% of leads are qualified, meaning savings above $1,000 a month: 45 × 0.20 = 9.
- 30% of qualified leads want a call: 9 × 0.30 = 2.7.
- 20% of calls become customers: 2.7 × 0.20 = 0.54.
- Assumed first-year contract value: $6,000.

Revenue per 1,000 visitors: 0.54 × $6,000 = **$3,240**.
Margin before fixed cost: $3,240 − $0.48 ≈ $3,240.

## 6. Does paid traffic work?

At an assumed $3 per click, 1,000 visitors cost $3,000. That buys 0.54 customers, so the acquisition cost per customer is $3,000 / 0.54 = **$5,556**, against $6,000 of first-year value. That is roughly break-even and not worth scaling. At $0 a click (shared links, community posts, search) the same traffic is very profitable, which is why GTM.md puts organic channels first.

## 7. What would change the answer

- If the share of qualified leads is 10% and not 20%, revenue halves to about $1,620 per 1,000 visitors.
- If only 5% of results lead to an email, leads drop to 15 and revenue to about $1,080.
- The LLM cost barely matters. The conversion rates and the contract value are what decide whether this works.

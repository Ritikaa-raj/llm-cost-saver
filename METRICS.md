# Metrics

> There is no real traffic yet. This document defines what I would track and why. All targets are my guesses and will change after the first month of real data.

## The one number that matters

**Qualified leads per 100 completed results.** A qualified lead is someone who left an email and whose estimated savings are above $1,000 a month. It measures both whether the tool is useful (people finish) and whether it finds people Meterline can help.

## Funnel metrics

| Metric | Definition | Starting target (a guess) |
|---|---|---|
| Completion rate | Visitors who create a result page, divided by visitors | 30% |
| Intake use | Visitors who try plain-English intake, divided by visitors | 40% |
| Intake success | Intake calls that return valid fields, divided by all intake calls | above 90% |
| Share rate | Result pages opened by someone other than the creator, per result | 10% |
| Lead rate | Emails left, divided by results | 15% |
| Qualified share | Leads with savings above $1,000 a month, divided by leads | 20% |
| Call requests | Leads who tick the call box | 30% of qualified |

## Health metrics

- **Intake failure reasons:** timeouts, invalid JSON, rate limits. The app logs the reason (never the text or key). If failures go above 10%, the form fallback is doing too much work.
- **Daily LLM spend:** should stay far under the $5 cap (see UNIT_ECONOMICS.md).
- **Page speed:** Lighthouse mobile scores checked before each release.

## How each is collected

Completion, share and lead counts come from the database that already stores reports and leads. Visitor counts need a privacy-friendly analytics tool that does not use cookies, which I have not added yet. Until then, the funnel metrics that need visitors cannot be measured, and I would say so and not estimate them.

## What I would do with the numbers

If completion is low, the form is too long. If sharing is low, the preview card or the link is not appealing. If leads are many but few qualified, the traffic is the wrong audience and I change the channel. If qualified leads are many but no one asks for a call, the Meterline box needs better wording.

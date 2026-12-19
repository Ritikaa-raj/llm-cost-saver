# Go-to-market

> The numbers and channels below are my plan and assumptions. Nothing here is a measured result yet.

## Who this is for

Teams that already pay for LLM APIs and have started to notice the bill. The sweet spot is a startup or small product team spending about $500 to $20,000 a month across two or more providers. Below $50 a month of possible savings, the tool says so honestly and offers a price-drop alert instead. Above $1,000 a month, the results page puts Meterline first, because that is where a conversation is worth having.

The buyer is usually the engineer who wrote the first integration, or the founder who sees the invoice. They do not want a sales call. They want a number they can trust in two minutes.

## The core loop

The product is a free calculator, and every result is a public page with its own link and a preview image that shows the savings figure. Someone who finds a large saving posts the link in their team chat or on social media. The preview card shows "Save $X a year on LLM costs", which is a reason to click. Each click is a new visitor who can run their own workload. Email and company are never on the public page, so sharing is safe.

## Channels, in the order I would try them

1. **Communities where people already compare model prices.** Posts on r/LLMDevs, r/LocalLLaMA and Hacker News ("Show HN") that lead with the finding, for example "A 40,000 requests a day support bot can drop its bill by about X by moving the easy requests to a small model", and link the tool as the way to check it. Cost: my time only.
2. **Founders and engineers who complain about their bill in public.** A short personal reply with their own numbers run through the tool, and the result link. No pitch. If the saving is above $1,000 a month, the Meterline offer is already on that page.
3. **Search.** One page per common question: "GPT vs Claude vs Gemini cost for 1M requests", "when does prompt caching pay off", "batch API discount by provider". Each ends with the calculator. Slow, but it compounds and costs nothing per visit.
4. **Paid ads.** Last, and only to test. See UNIT_ECONOMICS.md: at an assumed $3 a click, paid traffic barely pays back, so I would not scale it.

## First 10 conversations

My plan is to talk to ten real teams before I put effort into any channel, about how they choose models and who owns the bill. So far I have had a small number of these conversations, and they are written up in CUSTOMER_CONVERSATIONS.md. The aim is to learn whether people trust a savings estimate from a calculator, and what would make them ask for a call.

## What I would measure

Visitors, share of visitors who finish a calculation, share of results that are shared, leads per 100 results, and calls booked from the Meterline box. METRICS.md has the definitions.

## Risks I can see

- People may not trust savings from a tool that does not see their real traffic. The honest answer is to show every assumption and link every price.
- Prices change often, so the data goes stale. Each price has a check date, and the monthly refresh is the cost of keeping the tool honest.
- A calculator gets traffic but not intent. The lead form and the >$1,000 box are how intent is separated from curiosity.

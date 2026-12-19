# Customer conversations

Three real conversations with people who use LLM APIs. Screenshots of each are kept so they can be shown on request.

## Conversation 1: Amaan, uses AWS Bedrock (LinkedIn chat, 16 to 17 Dec 2026)

**Who:** A LinkedIn connection who uses AWS Bedrock in his projects. I messaged him on the evening of 16 Dec and he replied over the next day. It was a text chat, not a call.

**What he told me:**
- He uses AWS Bedrock. When I asked whether he uses it only to reach models or also to manage cost, he said it "depends on the use case".
- He picks a model by the complexity of the task. A simple task goes to a smaller model, which saves cost and is faster. Complex reasoning goes to a larger model.
- He also suggested rate limiters and caching API responses as ways to keep cost down.
- He tracks usage with AWS CloudWatch and the providers' own dashboards: tokens, API calls and cost. He watches for spikes and sets budget alerts.

**What I took from it:** His rule of thumb for small versus large models is the same idea as the cheaper-model step in the tool, and his caching tip matches the prompt-caching step. He did not mention batch pricing or committed capacity, which makes me think those are less familiar to people. He finds out about cost through dashboards and alerts after money is spent, so a calculator that works before choosing a model fills a different gap.

## Conversation 2

_Not done yet._

## Conversation 3

_Not done yet._

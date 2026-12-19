# TESTS

Run them with `npm test` (vitest). CI runs lint, type check and these tests on every push to `main`.

There are 29 tests in 4 files.

## Cost engine (`app/lib/engine.test.ts`, 7 tests)

The tests use small made-up prices, so the expected numbers are easy to check by hand.

| Test | What it proves |
| --- | --- |
| calculates the current monthly cost | Requests, tokens and per-million prices combine correctly |
| recommends a cheaper model that meets the quality bar | The downgrade lever only picks models that are good enough for the task |
| keeps a frontier model when the line must stay frontier | A "must stay frontier" line is never moved to a lower tier |
| does not double count levers | The four lever savings add up to exactly current minus final spend |
| works out caching on the recommended model, not the replaced one | Levers are applied in order: downgrade first, then caching |
| applies batch pricing only to traffic that can wait | Batch discount is limited to the share of requests that can wait 24 hours |
| reports no routing saving on the cheapest model | Routing never invents savings and is kept out of the headline total |

## Plain-English intake: checking the LLM output (`app/lib/intake.test.ts`, 10 tests)

These tests feed the validator the kinds of answers a model can give. Nothing from the model is trusted until it passes.

| Test | What it proves |
| --- | --- |
| accepts a valid answer and keeps the inferred fields | A correct answer passes and the "inferred" marks survive |
| accepts JSON wrapped in a markdown code fence | A common model habit does not cause a failure |
| rejects text that is not JSON | Plain prose from the model is thrown away |
| rejects a model id that is not in our price list | The model cannot invent a model we have no price for |
| rejects numbers sent as strings | Types are checked, not guessed |
| rejects numbers outside the allowed range | Negative or huge values are blocked |
| rejects an unknown task or quality | Only the allowed labels get through |
| rejects an empty list of lines | "No workload found" is handled as a failure |
| drops unknown names from the inferred list | Extra names cannot change a value |
| lists every model id we have prices for | The prompt always matches the price list |

## Abuse limits (`app/lib/limits.test.ts`, 3 tests)

Blocks after the limit, counts each visitor separately, and allows requests again after the time window.

## Saved reports and leads (`app/lib/report.test.ts`, 9 tests)

Checks the data that comes from the browser before it is saved: valid and invalid workloads, email checks, report id format, role list, and that the headline numbers add up across workloads.

## What is not tested

- The Gemini, Supabase and Resend calls are not tested automatically. They need real keys and are checked by hand (see BUILD_LOG.md).
- The share image and the pages are checked by hand and with Lighthouse, not by automated tests.

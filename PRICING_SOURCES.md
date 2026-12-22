# Pricing Sources

## 1. Overview

Meterline's cost calculator uses a local TypeScript pricing catalog located at `lib/pricing/catalog.ts`.

All prices are represented in USD per one million input or output tokens.

The catalog stores:

- Standard input prices.
- Standard output prices.
- Cached-input prices, where configured.
- Batch discount assumptions.
- Pricing source references.
- Last-reviewed dates.

The catalog is a static pricing snapshot used for deterministic estimates. It is not connected to live provider billing systems.

## 2. Official Provider Sources

The following official documentation pages are the primary references for pricing verification.

| Provider | Official pricing source |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google Gemini API | https://ai.google.dev/gemini-api/docs/pricing |
| Google Cloud Model Garden | https://cloud.google.com/model-garden/pricing |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Together AI | https://docs.together.ai/docs/serverless/models |

These references identify the official sources. Their inclusion does not mean every model entry in the local catalog has been independently verified.

## 3. Pricing Methodology

- Input and output prices are stored separately.
- Prices are normalized to USD per million tokens.
- Cached-input prices are stored separately when configured.
- Batch discounts are represented as calculator assumptions and must be checked against the relevant provider's actual eligibility rules.
- The calculator does not currently fetch live prices from provider APIs.
- The calculator uses a simplified pricing representation and may not capture every provider-specific billing condition.

## 4. Provider-Specific Considerations

### OpenAI
OpenAI pricing can vary by model, processing mode, context length, and caching configuration.

Standard, cached-input, and Batch API prices should be checked separately.

### Anthropic
Anthropic distinguishes between cache writes, cache reads, and standard input pricing.

Batch processing offers a 50% discount on eligible input and output token usage. Cache-write and cache-read rates should not be treated as interchangeable.

### Google Gemini
Gemini pricing may depend on model, input context length, modality, and processing mode.

Cached content and batch processing have separate pricing conditions that should be verified for each model.

### Mistral
Mistral pricing is model-specific. Cached-input rates are not available for every model.

Only models with an explicitly documented cached-input rate should receive a cached-input price in the catalog.

### DeepSeek
DeepSeek uses time-dependent peak and off-peak pricing for applicable models.

A single cached-input price cannot represent every billing period. The current local catalog uses a simplified price representation and does not dynamically calculate peak versus off-peak usage.

### Together AI
Together AI pricing is specific to the hosted model and inference offering.

The model identifier, availability, standard input/output rates, and cached-input rates should be checked against its serverless model catalog.

## 5. Important Limitations

1. Pricing and model availability can change. Users should verify provider documentation before making purchasing decisions.
2. Some provider prices depend on context length, inference region, usage tier, processing mode, or time of day.
3. Model tiers (`flagship`, `mid`, `small`) are application-level classifications, not official provider rankings.
4. Cached-input pricing is not necessarily equivalent across providers.
5. A cached-input rate does not guarantee that every request qualifies for prompt caching.
6. Batch discounts depend on provider-specific eligibility and processing requirements.
7. The 20% Meterline committed-capacity discount is a modeling assumption, not a published provider discount or guaranteed offer.
8. The calculator does not currently model every provider-specific pricing modifier.
9. Catalog prices and model identifiers require individual verification before production use.

## 6. Review Record

- Catalog location: `lib/pricing/catalog.ts`
- Catalog review date recorded in code: December 22, 2026
- Currency: USD
- Price unit: Per 1 million tokens
- Review approach: Official provider documentation references recorded; individual model entries require ongoing verification.
- Pricing retrieval: Static local catalog; no live provider pricing API integration.

## 7. Outstanding Verification

Before production use:

- Verify every model identifier against its official provider catalog.
- Confirm standard input and output prices for each model.
- Confirm cached-input pricing and applicable eligibility conditions.
- Verify batch discounts separately for each provider and model.
- Account for context-length and time-dependent pricing where applicable.
- Confirm hosted open-weight model availability and pricing.
- Review model retirement and replacement notices.
- Re-run cost-engine tests after catalog changes.

## 8. Disclaimer

Meterline's estimates are intended for planning and comparison, not as guaranteed billing quotes.

Actual costs may differ because of provider pricing changes, model availability, caching eligibility, batch processing conditions, context length, regional pricing, and other billing modifiers.

Users should verify current prices and applicable terms directly with their providers.
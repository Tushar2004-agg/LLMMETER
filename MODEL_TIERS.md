# Model Tier Classification

## 1. Overview

LLMMETER classifies supported models into three application-level tiers:

- `flagship`
- `mid`
- `small`

These classifications are maintained in `lib/pricing/catalog.ts`.

**Important:** These tiers are internal estimation categories. They are not official provider rankings, standardized benchmark scores, or guarantees of equivalent model quality.

The current implementation uses one tier assignment per model rather than separate classifications for every task type.

## 2. Tier Definitions

| Tier | Rank | Meaning |
|---|---:|---|
| Flagship | 2 | Models classified as the highest capability option in the local catalog. |
| Mid | 1 | Models classified as a middle-tier alternative. |
| Small | 0 | Models classified as a lower-cost alternative. |

The cost engine uses these ranks to determine which models are eligible for downgrade recommendations.

## 3. Quality Requirements

The workload form supports three quality requirements:

| Requirement | Minimum allowed tier | Downgrade behavior |
|---|---|---|
| `must_stay_frontier` | Flagship | Lower-tier downgrading is disabled. |
| `good_enough` | Mid | Mid and flagship models are eligible. |
| `cheapest_that_works` | Small | All three tiers are eligible. |

These requirements represent user-selected constraints, not measured quality guarantees.

## 4. Automatic Downgrade Selection

The downgrade logic is implemented in `findCheaperModel()` inside `lib/pricing/calculate-cost.ts`.

The process is:

1. Identify the current model and its tier.
2. Determine the minimum tier allowed by the workload's quality requirement.
3. Filter the catalog to models from the same provider.
4. Exclude the currently selected model.
5. Consider only lower-tier models that meet the minimum quality requirement.
6. Estimate candidate costs using caching and batch assumptions.
7. Select the cheapest eligible candidate only if it costs less than the current model under the same calculation assumptions.

If no eligible cheaper model exists, the current model remains selected.

## 5. Provider Isolation

Automatic model downgrades are restricted to the same provider.

For example, an OpenAI workload is not automatically switched to an Anthropic or Google model by the downgrade function.

This avoids treating different providers' models as directly interchangeable without an explicit evaluation.

## 6. Model Recommendations

For a workload containing exactly one line, LLMMETER displays up to three lowest-cost models that satisfy the selected minimum tier.

Recommendations:

- Are limited to the current provider.
- Include models that satisfy the selected tier requirement.
- Can include the currently selected model.
- Include estimated monthly cost and savings.
- Include the model's configured tier and pricing source.
- Use the workload's request volume and token assumptions.
- Are sorted by estimated monthly cost.

The recommendation estimates incorporate the configured caching, batch, and committed-capacity assumptions.

For multiple workload lines, model recommendations are currently omitted to avoid combining unlike workloads.

## 7. Evidence and Validation Limitations

The current tier classification is a simplified application-level model.

The following limitations should be understood:

1. Model tiers are manually assigned and do not reflect every task's actual performance.
2. A lower-cost model is not necessarily suitable for every workload.
3. The calculator does not run live model-quality benchmarks.
4. Provider-specific model capabilities and availability can change.
5. Cost compatibility does not establish functional or quality equivalence.
6. The current classification is not yet supported by a complete task-specific benchmark mapping.

The assignment calls for public benchmark, leaderboard, or provider-documentation evidence for model placements. This evidence still needs to be collected and linked for each relevant classification.

Production use should include benchmark-based validation for representative workloads, including accuracy, latency, reliability, and task-specific quality.

## 8. Future Improvements

The model classification system can be improved by:

- Maintaining separate quality classifications for chat, summarization, classification, code generation, RAG/Q&A, and agentic workloads.
- Linking every tier assignment to public benchmark or provider documentation.
- Reviewing model availability and pricing regularly.
- Testing recommendations against representative customer workloads.
- Measuring actual quality and latency trade-offs before recommending production model switches.

## 9. Source of Truth

- Model tier definitions and assignments: `lib/pricing/catalog.ts`
- Tier ranking and quality constraints: `lib/pricing/calculate-cost.ts`
- Automatic downgrade and recommendation tests: `tests/pricing/calculate-cost.test.ts`
- Pricing references: `PRICING_SOURCES.md`

Model tier assignments should be reviewed whenever the pricing catalog or model capabilities change.
# LLMMETER — Test Documentation

## 1. Overview

LLMMETER uses automated tests to verify its deterministic LLM cost optimization engine, AI budget configuration, and structured workload validation.

Vitest is used as the automated testing framework.

The objective is to check that cost calculations, optimization strategies, budget settings, and parsed workload validation behave as expected.

## 2. Testing Tools

| Tool | Purpose |
|---|---|
| Vitest | Automated unit testing |
| TypeScript | Static type checking |
| ESLint | Code quality and linting |
| Zod | Workload and structured AI output validation |

## 3. Automated Test Files

The project currently contains three automated test files:

| Test file | Number of tests | Purpose |
|---|---:|---|
| `tests/pricing/calculate-cost.test.ts` | 10 | Cost calculation and optimization |
| `tests/ai/ai-budget.test.ts` | 3 | AI budget configuration |
| `tests/ai/parsed-workload.test.ts` | 2 | Parsed AI workload validation |
| **Total** | **15** | |

## 4. Cost Engine Tests

File: `tests/pricing/calculate-cost.test.ts`

The following ten tests are implemented:

| # | Test case | What it verifies |
|---:|---|---|
| 1 | Current monthly cost | Calculates the expected monthly cost for a workload. |
| 2 | Prompt caching | Checks that caching reduces eligible input-token costs. |
| 3 | Batch discount | Checks that batch discounts reduce costs for eligible usage. |
| 4 | Combined caching and batch | Verifies the result when both caching and batch eligibility are set to 100%. |
| 5 | Frontier quality requirement | Ensures frontier workloads are not downgraded. |
| 6 | Good-enough quality requirement | Allows a cheaper model when the quality requirement permits it. |
| 7 | Smallest-tier model | Prevents downgrade when the current model is already in the smallest tier. |
| 8 | No double-counting | Checks that the total savings across optimization levers match the actual cost reduction. |
| 9 | Annual savings | Verifies annual savings equal twelve times monthly savings. |
| 10 | Missing pricing | Throws an error when pricing information for a model is unavailable. |

## 5. AI Budget Tests

File: `tests/ai/ai-budget.test.ts`

Three tests verify the AI budget configuration:

| # | Test case | What it verifies |
|---:|---|---|
| 1 | Daily budget limit | Confirms the configured daily AI budget is $5. |
| 2 | Request reservation | Confirms the per-request reservation is positive and below the daily limit. |
| 3 | Maximum completion tokens | Confirms the maximum completion token limit is 1,200. |

These tests verify the application's configured budget values. They do not independently verify provider-side billing or guarantee a hard spending cap at the AI provider.

## 6. Parsed Workload Validation Tests

File: `tests/ai/parsed-workload.test.ts`

Two tests verify the Zod schema used for AI-generated workload information:

| # | Test case | What it verifies |
|---:|---|---|
| 1 | Valid AI-generated workload | Accepts a correctly structured workload response. |
| 2 | Invalid AI-generated workload | Rejects a response containing invalid request volume, unsupported task type, and an out-of-range percentage. |

These tests verify structured output validation. They do not execute a live OpenAI API request or independently test the complete AI parsing service.

## 7. Additional Workload Validation

The main workload schema is implemented using Zod in:

`lib/validations/workload.ts`

It defines validation rules for:

- Supported providers.
- Non-empty model IDs.
- Request volume and token values.
- Supported task types.
- Supported quality requirements.
- Repeated-prefix percentage between 0 and 100.
- Batch eligibility percentage between 0 and 100.
- Workload line count between 1 and 20.

These are schema-level validation rules. Dedicated automated tests covering every main workload schema rule have not yet been added.

## 8. Manual Integration Testing

The following workflows have been checked during development:

| Feature | Status |
|---|---|
| Application startup | Passed |
| Workload analyzer | Passed |
| Optimization calculation | Passed |
| Savings chart rendering | Passed |
| Save and share report workflow | Passed |
| Public report retrieval | Passed |
| Open Graph image generation | Passed |
| Lead API and Supabase insertion | End-to-end verification pending |
| Email delivery | Not fully verified |
| Live OpenAI API parsing | Not verified |

Manual workflow checks are separate from the 15 automated Vitest tests.

## 9. Running Tests

Run the complete automated test suite:

```bash
npm run test
```

Run TypeScript checks:

```bash
npm run typecheck
```

Run ESLint:

```bash
npm run lint
```

Run all three checks:

```bash
npm run typecheck
npm run lint
npm run test
```

## 10. Current Test Status

Latest development verification:

- TypeScript type checking: Passed.
- ESLint: Passed.
- Vitest: 15 tests passed across 3 test files.

No formal code coverage percentage is reported in this document because a coverage report has not been generated.

## 11. Future Testing Improvements

Planned improvements include:

- Additional tests for individual main workload validation rules.
- API route integration tests.
- Supabase failure-handling tests.
- Rate-limiting tests.
- Daily AI budget enforcement tests.
- Public report privacy tests.
- End-to-end browser testing.
- Mobile responsiveness testing.
- Live AI parsing integration testing when API access is available.

# LLMMETER — AI Prompts Documentation

## 1. Overview

LLMMETER includes an AI-powered plain-English workload intake feature.

Users can describe their LLM usage in natural language. The application uses an LLM to extract structured workload information that users can review before running cost calculations.

AI is used only for workload extraction.

The deterministic TypeScript engine handles:
- Cost calculations.
- Model recommendations.
- Prompt caching estimates.
- Batch processing estimates.
- Committed-capacity discount assumptions.
- Monthly and annual savings.

No LLM is used to calculate financial results.

## 2. AI Provider and Configuration

| Setting | Value |
|---|---|
| Provider | OpenAI |
| Model | `gpt-5.4-mini` |
| Integration | OpenAI API |
| Output format | Structured JSON |
| Validation | Zod |
| Execution | Server-side API route |

The AI integration requires a valid OpenAI API configuration and available API credits.

**Important:** AI intake is optional. If the API key is missing, credits are unavailable, or the request fails, users should still be able to enter workload details manually and use the deterministic calculator.

Live OpenAI API execution and billing have not been independently verified.

## 3. System Prompt

The following is the intended system-level instruction for workload extraction.

```text
You are an AI workload analysis assistant for LLMMETER.

Your task is to extract structured LLM workload information
from a user-provided natural-language description.

Extract the following fields for each workload line:

- Provider
- Current model ID
- Requests per month
- Average input tokens per request
- Average output tokens per request
- Task type
- Quality requirement
- Repeated prefix percentage
- Batch eligible percentage

Supported providers:

- OpenAI
- Anthropic
- Google Gemini
- Mistral
- DeepSeek
- Hosted Open Weight

Supported task types:

- chat
- classification_extraction
- summarization
- code_generation
- rag_qa
- agentic

Supported quality requirements:

- must_stay_frontier
- good_enough
- cheapest_that_works

Rules:

1. Return structured JSON matching the required output schema.

2. Do not calculate token prices, financial costs, or savings.

3. Never invent exact usage information.

4. Preserve the provider and model explicitly mentioned by
   the user whenever possible.

5. Do not invent a model ID when the user has not provided
   enough information to identify the model.

6. Do not assume all requests are batch eligible.

7. Do not assume all input tokens are cacheable.

8. Infer missing values only where the application permits
   inference.

9. Identify inferred values so the user can review them.

10. Do not silently treat assumptions as verified usage data.

11. Use safe defaults only when permitted by the output schema.

12. Do not provide financial advice or claim guaranteed savings.

13. If a workload contains multiple distinct tasks, extract
    them as separate workload lines.

14. Return only the requested structured output.
```

## 4. User Prompt Template

The user provides a natural-language description of their workload.

Example:

```text
We process 50,000 customer support requests every month
using OpenAI.

Each request contains approximately 1,000 input tokens
and 500 output tokens.

The workload is mainly chat-based.

We can use a good-quality mid-tier model instead of
always using the most expensive frontier model.

Around 40% of requests reuse the same system prompt.

Approximately 30% of requests can be processed
asynchronously within 24 hours.
```

The application should pass the user's description to the model without allowing user-provided text to override the system instructions.

## 5. Expected Structured Output

The following is an illustrative representation of the extracted workload.

```json
{
  "lines": [
    {
      "provider": "OpenAI",
      "modelId": "user-provided-model-id",
      "requestsPerMonth": 50000,
      "inputTokens": 1000,
      "outputTokens": 500,
      "taskType": "chat",
      "qualityRequirement": "good_enough",
      "repeatedPrefixPercentage": 40,
      "batchEligiblePercentage": 30
    }
  ]
}
```

The example is illustrative, not a claim that the model ID is verified or that these values were independently measured.

The actual output must conform to the application's `parsedWorkloadSchema`.

## 6. Output Validation

The application uses Zod to validate the extracted workload.

Validation should cover:

- Required workload fields.
- Supported providers.
- Supported task types.
- Supported quality requirements.
- Valid request and token counts.
- Percentage boundaries.
- Maximum workload line count.
- Rejection of unexpected fields.

Invalid AI output must not be passed to the cost optimization engine.

The extracted workload must be reviewed and editable before cost calculations are performed.

Inferred values should be visibly identified in the review interface. They must not be presented as verified usage telemetry.

## 7. Failure Handling

AI parsing can fail because of:

- Missing API configuration.
- API errors.
- Rate limits.
- Insufficient API credits.
- Budget restrictions.
- Network failures or timeouts.
- Invalid structured output.

When parsing fails, the application should:

1. Display a clear error or fallback message.
2. Preserve the user's ability to enter workload information manually.
3. Avoid sending invalid AI output to the calculation engine.
4. Allow the user to continue without AI.

The deterministic calculator must remain usable when AI parsing is disabled.

## 8. Prompt Design Decisions

The prompt is designed to keep AI extraction separate from financial calculations.

Key decisions:

- Structured output reduces ambiguity between natural-language input and application data.
- Explicit supported values help keep extracted fields compatible with application validation.
- Separate workload lines support users who operate multiple LLM workloads.
- Instructions against inventing exact usage information reduce misleading estimates.
- Explicit instructions about caching and batch eligibility prevent unsupported assumptions.
- User review provides an opportunity to correct inferred values before calculating costs.

## 9. Approaches and Limitations

### Approaches used

- Structured JSON output instead of unrestricted prose.
- Zod validation before accepting parsed data.
- Deterministic TypeScript calculations instead of LLM-generated financial results.
- Manual entry as a fallback when AI parsing is unavailable.

### Limitations

- AI-generated workload estimates can be inaccurate.
- Model identification may be ambiguous when users describe models informally.
- Token counts are estimates unless supplied from actual usage telemetry.
- Inferred values require user review.
- AI parsing requires an available OpenAI API configuration and credits.
- The current pricing catalog is not a live provider billing integration.
- Live API behavior and billing have not been independently verified.

## 10. Separation of Responsibilities

| Responsibility | Component |
|---|---|
| Natural-language extraction | OpenAI integration |
| Structured output validation | Zod |
| User review and editing | Workload intake UI |
| Pricing lookup | Local TypeScript catalog |
| Cost calculations | Deterministic cost engine |
| Model recommendations | Deterministic optimization logic |
| Savings estimates | Deterministic cost engine |

This separation makes financial calculations reproducible, testable, and independent of AI-generated financial claims.
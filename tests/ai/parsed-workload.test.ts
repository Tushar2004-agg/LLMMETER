
import { describe, expect, it } from "vitest";
import { parsedWorkloadSchema } from "@/lib/validations/parsed-workload";

describe("Parsed workload validation", () => {
  it("accepts a valid AI-generated workload", () => {
    const validResponse = {
      lines: [
        {
          provider: "OpenAI",
          modelId: "gpt-4.1",
          requestsPerMonth: 10000,
          inputTokens: 1000,
          outputTokens: 500,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixPercentage: 20,
          batchEligiblePercentage: 10,
          inferredFields: [],
        },
      ],
    };

    const result = parsedWorkloadSchema.safeParse(validResponse);

    expect(result.success).toBe(true);
  });

  it("rejects an invalid AI-generated workload", () => {
    const invalidResponse = {
      lines: [
        {
          provider: "OpenAI",
          modelId: "gpt-4.1",
          requestsPerMonth: -100,
          inputTokens: 1000,
          outputTokens: 500,
          taskType: "invalid_task",
          qualityRequirement: "good_enough",
          repeatedPrefixPercentage: 120,
          batchEligiblePercentage: 10,
          inferredFields: [],
        },
      ],
    };

    const result = parsedWorkloadSchema.safeParse(invalidResponse);

    expect(result.success).toBe(false);
  });
});

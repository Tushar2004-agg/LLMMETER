
import { describe, it, expect } from "vitest";
import { calculateOptimization } from "@/lib/pricing/calculate-cost";
import type { Workload } from "@/lib/validations/workload";

function createWorkload(
  overrides: Partial<Workload["lines"][number]> = {},
): Workload {
  return {
    lines: [
      {
        provider: "OpenAI",
        modelId: "gpt-6.3-astra",
        requestsPerMonth: 100_000,
        inputTokens: 1_000,
        outputTokens: 500,
        taskType: "chat",
        qualityRequirement: "must_stay_frontier",
        repeatedPrefixPercentage: 0,
        batchEligiblePercentage: 0,
        ...overrides,
      },
    ],
  };
}

describe("LLM cost calculation engine", () => {
  it("calculates current monthly cost correctly", () => {
    const result = calculateOptimization(createWorkload());
    expect(result.currentMonthlyCost).toBe(2800);
  });

  it("reduces input cost when prompt caching is enabled", () => {
    const withoutCaching = calculateOptimization(createWorkload());
    const withCaching = calculateOptimization(
      createWorkload({ repeatedPrefixPercentage: 50 }),
    );

    expect(withCaching.optimizedMonthlyCost).toBeLessThan(
      withoutCaching.optimizedMonthlyCost,
    );
    expect(withCaching.lines[0].savingsByLever.caching).toBeGreaterThan(0);
  });

  it("applies batch discount only to eligible usage", () => {
    const noBatch = calculateOptimization(createWorkload());
    const withBatch = calculateOptimization(
      createWorkload({ batchEligiblePercentage: 50 }),
    );

    expect(withBatch.lines[0].savingsByLever.batch).toBeGreaterThan(0);
    expect(withBatch.optimizedMonthlyCost).toBeLessThan(
      noBatch.optimizedMonthlyCost,
    );
  });

  it("calculates 100% caching and batch eligibility correctly", () => {
    const result = calculateOptimization(
      createWorkload({
        repeatedPrefixPercentage: 100,
        batchEligiblePercentage: 100,
      }),
    );

    expect(result.currentMonthlyCost).toBe(2800);
    expect(result.lines[0].afterCachingCost).toBe(2040);
    expect(result.lines[0].afterBatchCost).toBe(1040);
    expect(result.optimizedMonthlyCost).toBe(832);
  });

  it("does not downgrade frontier workloads", () => {
    const result = calculateOptimization(
      createWorkload({ qualityRequirement: "must_stay_frontier" }),
    );

    expect(result.lines[0].recommendedModel).toBe("gpt-6.3-astra");
  });

  it("allows a cheaper model for good-enough workloads", () => {
    const result = calculateOptimization(
      createWorkload({ qualityRequirement: "good_enough" }),
    );

    expect(result.lines[0].recommendedModel).not.toBe("gpt-6.3-astra");
    expect(result.lines[0].savingsByLever.modelDowngrade).toBeGreaterThan(0);
  });

  it("does not downgrade an already small-tier model", () => {
    const result = calculateOptimization(
      createWorkload({
        modelId: "gpt-6-luna",
        qualityRequirement: "cheapest_that_works",
      }),
    );

    expect(result.lines[0].recommendedModel).toBe("gpt-6-luna");
  });

  it("does not double-count caching and batch savings", () => {
    const result = calculateOptimization(
      createWorkload({
        repeatedPrefixPercentage: 50,
        batchEligiblePercentage: 50,
      }),
    );

    const line = result.lines[0];

    const totalLeverSavings =
      line.savingsByLever.caching +
      line.savingsByLever.batch +
      line.savingsByLever.modelDowngrade +
      line.savingsByLever.committedCapacity;

    expect(
      Math.abs(
        totalLeverSavings -
          (line.currentMonthlyCost - line.optimizedMonthlyCost),
      ),
    ).toBeLessThan(0.00001);
  });

  it("calculates annual savings as twelve times monthly savings", () => {
    const result = calculateOptimization(
      createWorkload({
        qualityRequirement: "good_enough",
        repeatedPrefixPercentage: 30,
        batchEligiblePercentage: 20,
      }),
    );

    expect(result.annualSavings).toBeCloseTo(
      result.monthlySavings * 12,
      5,
    );
  });

  it("throws an error when pricing is missing", () => {
    expect(() =>
      calculateOptimization(createWorkload({ modelId: "unknown-model" })),
    ).toThrow("Pricing not found");
  });
});

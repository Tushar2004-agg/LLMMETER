
import { describe, expect, it } from "vitest";
import { AI_BUDGET } from "@/lib/ai-budget";

describe("AI budget configuration", () => {
  it("sets the daily budget limit to $5", () => {
    expect(AI_BUDGET.dailyLimitUsd).toBe(5);
  });

  it("keeps the per-request reservation positive and below the daily limit", () => {
    expect(AI_BUDGET.requestReservationUsd).toBeGreaterThan(0);
    expect(AI_BUDGET.requestReservationUsd).toBeLessThan(
      AI_BUDGET.dailyLimitUsd
    );
  });

  it("limits maximum completion tokens to 1200", () => {
    expect(AI_BUDGET.maxOutputTokens).toBe(1200);
  });
});

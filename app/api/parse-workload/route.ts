
import { NextRequest, NextResponse } from "next/server";
import { intakeRequestSchema } from "@/lib/validations/workload";
import {
  parseWorkloadDescription,
  AIProviderResponseError,
} from "@/services/ai/parse-workload";

import {
  checkDailyLLMBudget,
  checkLLMRateLimit,
  settleLLMBudget,
  releaseLLMBudget,
} from "@/lib/llm-guards";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let budgetReservation: {
    date: string;
    reservedUsd: number;
  } | null = null;

  let providerCallSucceeded = false;

  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid JSON request body.",
          fallback: "manual",
        },
        { status: 400 },
      );
    }

    const validation = intakeRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Please provide a description between 10 and 5000 characters.",
          fallback: "manual",
        },
        { status: 400 },
      );
    }

    const forwardedFor = request.headers.get("x-forwarded-for");

    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() || "unknown";

    const rateLimitAllowed = await checkLLMRateLimit(ipAddress);

    if (!rateLimitAllowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many requests. Please try again in 10 minutes.",
          fallback: "manual",
        },
        { status: 429 },
      );
    }

    const budget = await checkDailyLLMBudget();

    if (!budget.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Daily AI budget reached. Please use the manual form.",
          fallback: "manual",
        },
        { status: 429 },
      );
    }

    budgetReservation = {
      date: budget.date,
      reservedUsd: budget.reservedUsd,
    };

    const result = await parseWorkloadDescription(
      validation.data.description,
    );

    providerCallSucceeded = true;

    const cost = await settleLLMBudget(
      budget.date,
      budget.reservedUsd,
      result.usage.promptTokens,
      result.usage.completionTokens,
    );

    budgetReservation = null;

    return NextResponse.json({
      success: true,
      data: result,
      usage: {
        promptTokens: result.usage.promptTokens,
        completionTokens: result.usage.completionTokens,
        actualCostUsd: cost.actualCost,
      },
      fallback: null,
    });
  } catch (error) {
    console.error("Workload parsing failed:", error);

    // The provider returned a response, even though processing failed.
    if (error instanceof AIProviderResponseError) {
      providerCallSucceeded = true;
    }

    // Release only when the provider did not return a response.
    if (budgetReservation && !providerCallSucceeded) {
      try {
        await releaseLLMBudget(
          budgetReservation.date,
          budgetReservation.reservedUsd,
        );

        budgetReservation = null;
      } catch (releaseError) {
        console.error(
          "Could not release LLM reservation:",
          releaseError,
        );
      }
    }

    const apiError =
      typeof error === "object" && error !== null
        ? (error as { code?: string; status?: number })
        : {};

    if (
      apiError.code === "insufficient_quota" ||
      apiError.code === "credit_balance_exhausted"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "AI credits are unavailable. Please use the manual form.",
          fallback: "manual",
        },
        { status: 503 },
      );
    }

    if (apiError.status === 429) {
      return NextResponse.json(
        {
          success: false,
          error: "AI service is temporarily rate-limited.",
          fallback: "manual",
        },
        { status: 429 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error:
          "AI service is unavailable. Please use the manual workload form.",
        fallback: "manual",
      },
      { status: 503 },
    );
  }
}

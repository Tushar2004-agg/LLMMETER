
import "server-only";

import { createHash } from "crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { AI_BUDGET } from "@/lib/ai-budget";

const DAILY_BUDGET_USD = AI_BUDGET.dailyLimitUsd;
const REQUEST_RESERVATION_USD = AI_BUDGET.requestReservationUsd;

function validateBudgetArguments(date: string, reservedUsd: number) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(reservedUsd) ||
    reservedUsd <= 0
  ) {
    throw new Error("Invalid LLM budget reservation details.");
  }
}

export async function checkDailyLLMBudget() {
  const today = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabaseAdmin.rpc(
    "reserve_llm_budget",
    {
      p_day: today,
      p_amount: REQUEST_RESERVATION_USD,
      p_daily_limit: DAILY_BUDGET_USD,
    },
  );

  if (error) {
    console.error("LLM budget check failed:", error);
    throw new Error("Unable to verify the daily AI budget.");
  }

  return {
    allowed: data === true,
    date: today,
    reservedUsd: REQUEST_RESERVATION_USD,
  };
}

export async function checkLLMRateLimit(ipAddress: string) {
  if (
    typeof ipAddress !== "string" ||
    ipAddress.trim().length === 0
  ) {
    throw new Error("Invalid client IP address.");
  }

  const hashedIp = createHash("sha256")
    .update(ipAddress.trim())
    .digest("hex");

  const { data, error } = await supabaseAdmin.rpc(
    "consume_api_rate_limit",
    {
      p_key: `llm:${hashedIp}`,
      p_window_seconds: 600,
      p_max_requests: 5,
    },
  );

  if (error) {
    console.error("LLM rate-limit check failed:", error);
    throw new Error("Unable to verify the AI request limit.");
  }

  return data === true;
}

export async function settleLLMBudget(
  date: string,
  reservedUsd: number,
  promptTokens: number,
  completionTokens: number,
) {
  validateBudgetArguments(date, reservedUsd);

  if (
    !Number.isSafeInteger(promptTokens) ||
    !Number.isSafeInteger(completionTokens) ||
    promptTokens < 0 ||
    completionTokens < 0
  ) {
    throw new Error("Invalid token usage received from AI provider.");
  }

  const inputCost =
    (promptTokens / 1_000_000) *
    AI_BUDGET.inputPricePerMillion;

  const outputCost =
    (completionTokens / 1_000_000) *
    AI_BUDGET.outputPricePerMillion;

  const actualCost = inputCost + outputCost;

  if (!Number.isFinite(actualCost)) {
    throw new Error("Invalid actual AI usage cost.");
  }

  const { error } = await supabaseAdmin.rpc(
    "settle_llm_budget",
    {
      p_day: date,
      p_reserved: reservedUsd,
      p_actual: actualCost,
    },
  );

  if (error) {
    console.error("LLM budget settlement failed:", error);
    throw new Error("Unable to settle the AI budget.");
  }

  return {
    inputCost,
    outputCost,
    actualCost,
  };
}

export async function releaseLLMBudget(
  date: string,
  reservedUsd: number,
) {
  validateBudgetArguments(date, reservedUsd);

  const { error } = await supabaseAdmin.rpc(
    "release_llm_budget",
    {
      p_day: date,
      p_reserved: reservedUsd,
    },
  );

  if (error) {
    console.error("LLM budget release failed:", error);
    throw new Error("Unable to release the reserved AI budget.");
  }
}

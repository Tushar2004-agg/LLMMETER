
import { getEncoding } from "js-tiktoken";

const MAX_INPUT_TOKENS = 25_000;
const MAX_OUTPUT_TOKENS = 1_200;

const INPUT_PRICE_PER_MILLION = 0.75;
const OUTPUT_PRICE_PER_MILLION = 4.5;

const SAFETY_MULTIPLIER = 2;

// Approximate token counting using o200k_base.
const encoding = getEncoding("o200k_base");

const estimatedMaximumCost =
  (
    MAX_INPUT_TOKENS * INPUT_PRICE_PER_MILLION +
    MAX_OUTPUT_TOKENS * OUTPUT_PRICE_PER_MILLION
  ) /
  1_000_000;

export function countInputTokens(text: string): number {
  return encoding.encode(text).length;
}

export const AI_BUDGET = {
  dailyLimitUsd: 5,
  maxInputTokens: MAX_INPUT_TOKENS,
  maxOutputTokens: MAX_OUTPUT_TOKENS,
  inputPricePerMillion: INPUT_PRICE_PER_MILLION,
  outputPricePerMillion: OUTPUT_PRICE_PER_MILLION,
  requestReservationUsd:
    Math.ceil(estimatedMaximumCost * SAFETY_MULTIPLIER * 100) / 100,
} as const;

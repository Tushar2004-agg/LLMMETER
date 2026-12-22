
export type ModelTier = "flagship" | "mid" | "small";

export interface ModelPricing {
  provider: string;
  modelId: string;
  displayName: string;
  tier: ModelTier;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion?: number;
  batchDiscountPercentage?: number;
  pricingSource: string;
  lastVerified: string;
}

const verifiedDate = "2026-12-22";

export const modelPricingCatalog: ModelPricing[] = [
  // OpenAI — Standard API pricing, short context
  {
    provider: "OpenAI",
    modelId: "gpt-6.3-astra",
    displayName: "GPT-6.3 Astra",
    tier: "flagship",
    inputPricePerMillion: 8,
    outputPricePerMillion: 40,
    cachedInputPricePerMillion: 0.4,
    batchDiscountPercentage: 50,
    pricingSource: "https://developers.openai.com/api/docs/pricing",
    lastVerified: verifiedDate,
  },
  {
    provider: "OpenAI",
    modelId: "gpt-6.2-sol",
    displayName: "GPT-6.2 Sol",
    tier: "mid",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.1,
    batchDiscountPercentage: 50,
    pricingSource: "https://developers.openai.com/api/docs/pricing",
    lastVerified: verifiedDate,
  },
  {
    provider: "OpenAI",
    modelId: "gpt-6-luna",
    displayName: "GPT-6 Luna",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    batchDiscountPercentage: 50,
    pricingSource: "https://developers.openai.com/api/docs/pricing",
    lastVerified: verifiedDate,
  },

  // Anthropic — Claude API
  {
    provider: "Anthropic",
    modelId: "claude-opus-5-5",
    displayName: "Claude Opus 5.5",
    tier: "flagship",
    inputPricePerMillion: 4,
    outputPricePerMillion: 20,
    cachedInputPricePerMillion: 0.2,
    batchDiscountPercentage: 50,
    pricingSource: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: verifiedDate,
  },
  {
    provider: "Anthropic",
    modelId: "claude-sonnet-5-5",
    displayName: "Claude Sonnet 5.5",
    tier: "mid",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.1,
    batchDiscountPercentage: 50,
    pricingSource: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: verifiedDate,
  },
  {
    provider: "Anthropic",
    modelId: "claude-haiku-5-5",
    displayName: "Claude Haiku 5.5",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    batchDiscountPercentage: 50,
    pricingSource: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: verifiedDate,
  },

  // Google Gemini — Vertex AI, standard pricing up to 200K input tokens
  {
    provider: "Google Gemini",
    modelId: "gemini-2.5-pro",
    displayName: "Gemini 2.5 Pro",
    tier: "flagship",
    inputPricePerMillion: 1.25,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.125,
    batchDiscountPercentage: 50,
    pricingSource: "https://cloud.google.com/model-garden/pricing",
    lastVerified: verifiedDate,
  },
  {
    provider: "Google Gemini",
    modelId: "gemini-2.5-flash",
    displayName: "Gemini 2.5 Flash",
    tier: "mid",
    inputPricePerMillion: 0.3,
    outputPricePerMillion: 2.5,
    cachedInputPricePerMillion: 0.03,
    batchDiscountPercentage: 50,
    pricingSource: "https://cloud.google.com/model-garden/pricing",
    lastVerified: verifiedDate,
  },
  {
    provider: "Google Gemini",
    modelId: "gemini-2.5-flash-lite",
    displayName: "Gemini 2.5 Flash Lite",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.4,
    cachedInputPricePerMillion: 0.01,
    batchDiscountPercentage: 50,
    pricingSource: "https://cloud.google.com/model-garden/pricing",
    lastVerified: verifiedDate,
  },

  // Mistral
  {
    provider: "Mistral",
    modelId: "mistral-large-4",
    displayName: "Mistral Large 4",
    tier: "flagship",
    inputPricePerMillion: 0.7,
    outputPricePerMillion: 2.1,
    cachedInputPricePerMillion: 0.07,
    pricingSource: "https://docs.mistral.ai/inference/pricing",
    lastVerified: verifiedDate,
  },
  {
    provider: "Mistral",
    modelId: "mistral-small-4",
    displayName: "Mistral Small 4",
    tier: "mid",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.6,
    pricingSource: "https://docs.mistral.ai/inference/pricing",
    lastVerified: verifiedDate,
  },
  {
    provider: "Mistral",
    modelId: "ministral-3-3b",
    displayName: "Ministral 3 3B",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.1,
    pricingSource: "https://docs.mistral.ai/inference/pricing",
    lastVerified: verifiedDate,
  },

  // DeepSeek — Peak-hour pricing
  {
    provider: "DeepSeek",
    modelId: "deepseek-v4-pro",
    displayName: "DeepSeek V4 Pro",
    tier: "flagship",
    inputPricePerMillion: 1.32,
    outputPricePerMillion: 3.96,
    cachedInputPricePerMillion: 0.044,
    pricingSource: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: verifiedDate,
  },
  {
    provider: "DeepSeek",
    modelId: "deepseek-flash",
    displayName: "DeepSeek Flash",
    tier: "small",
    inputPricePerMillion: 0.3,
    outputPricePerMillion: 1.2,
    cachedInputPricePerMillion: 0.006,
    pricingSource: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: verifiedDate,
  },

  // Hosted Open Weight — Together AI
  {
    provider: "Hosted Open Weight",
    modelId: "zai-org/GLM-5.3",
    displayName: "GLM 5.3",
    tier: "flagship",
    inputPricePerMillion: 1.26,
    outputPricePerMillion: 3.96,
    cachedInputPricePerMillion: 0.234,
    pricingSource: "https://docs.together.ai/docs/serverless/models",
    lastVerified: verifiedDate,
  },
  {
    provider: "Hosted Open Weight",
    modelId: "ricursive-ai/Ripple-65B-Preview",
    displayName: "Ripple 65B Preview",
    tier: "mid",
    inputPricePerMillion: 0.2,
    outputPricePerMillion: 0.6,
    cachedInputPricePerMillion: 0.02,
    pricingSource: "https://docs.together.ai/docs/serverless/models",
    lastVerified: verifiedDate,
  },
  {
    provider: "Hosted Open Weight",
    modelId: "zai-org/GLM-5.3-Flash",
    displayName: "GLM 5.3 Flash",
    tier: "small",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.03,
    pricingSource: "https://docs.together.ai/docs/serverless/models",
    lastVerified: verifiedDate,
  },
];

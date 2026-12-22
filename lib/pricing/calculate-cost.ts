
import {
  modelPricingCatalog,
  type ModelPricing,
  type ModelTier,
} from "@/lib/pricing/catalog";

import type {
  Workload,
  WorkloadLine,
} from "@/lib/validations/workload";

const MILLION = 1_000_000;
const METERLINE_DISCOUNT = 20;

type CostBreakdown = {
  currentMonthlyCost: number;
  afterCachingCost: number;
  afterBatchCost: number;
  afterModelOptimizationCost: number;
  optimizedMonthlyCost: number;
  savingsByLever: {
    caching: number;
    batch: number;
    modelDowngrade: number;
    committedCapacity: number;
  };
  recommendedModel: string;
  reasons: string[];
  pricingSource: string;
};

export type WorkloadCostResult = CostBreakdown & {
  provider: string;
  originalModel: string;
  requestsPerMonth: number;
};

export type ModelRecommendation = {
  provider: string;
  modelId: string;
  displayName: string;
  tier: ModelTier;
  estimatedMonthlyCost: number;
  estimatedMonthlySavings: number;
  savingsPercentage: number;
  pricingSource: string;
};

export type OptimizationResult = {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  totalSavingsPercentage: number;
  lines: WorkloadCostResult[];
  recommendations: ModelRecommendation[];
  assumptions: string[];
};

function roundCost(value: number): number {
  return (
    Math.round((value + Number.EPSILON) * 1_000_000) /
    1_000_000
  );
}

function getModelPricing(
  provider: string,
  modelId: string,
): ModelPricing {
  const pricing = modelPricingCatalog.find(
    (model) =>
      model.provider === provider &&
      model.modelId === modelId,
  );

  if (!pricing) {
    throw new Error(
      `Pricing not found for ${provider} / ${modelId}. Check the model catalog.`,
    );
  }

  return pricing;
}

function calculateRawCost(
  line: WorkloadLine,
  pricing: ModelPricing,
  options: {
    applyCaching: boolean;
    applyBatch: boolean;
  },
): number {
  const totalInputTokens =
    line.requestsPerMonth * line.inputTokens;

  const totalOutputTokens =
    line.requestsPerMonth * line.outputTokens;

  const cachePercentage = options.applyCaching
    ? line.repeatedPrefixPercentage / 100
    : 0;

  const batchPercentage = options.applyBatch
    ? line.batchEligiblePercentage / 100
    : 0;

  const cachedInputTokens =
    totalInputTokens * cachePercentage;

  const uncachedInputTokens =
    totalInputTokens - cachedInputTokens;

  // Cached tokens do not receive an additional batch discount.
  const batchDiscount =
    pricing.batchDiscountPercentage ?? 0;

  const effectiveBatchDiscount = options.applyBatch
    ? batchDiscount / 100
    : 0;

  const cachedInputPrice =
    pricing.cachedInputPricePerMillion ??
    pricing.inputPricePerMillion;

  const normalInputCost =
    (uncachedInputTokens / MILLION) *
    pricing.inputPricePerMillion;

  const cachedInputCost =
    (cachedInputTokens / MILLION) *
    cachedInputPrice;

  const batchInputSavings =
    normalInputCost *
    batchPercentage *
    effectiveBatchDiscount;

  const normalOutputCost =
    (totalOutputTokens / MILLION) *
    pricing.outputPricePerMillion;

  const batchOutputSavings =
    normalOutputCost *
    batchPercentage *
    effectiveBatchDiscount;

  return (
    normalInputCost -
    batchInputSavings +
    cachedInputCost +
    normalOutputCost -
    batchOutputSavings
  );
}

function getTierRank(tier: ModelTier): number {
  const ranks: Record<ModelTier, number> = {
    small: 0,
    mid: 1,
    flagship: 2,
  };

  return ranks[tier];
}

function getMinimumAllowedRank(
  qualityRequirement: WorkloadLine["qualityRequirement"],
): number {
  if (qualityRequirement === "must_stay_frontier") {
    return 2;
  }

  if (qualityRequirement === "good_enough") {
    return 1;
  }

  return 0;
}

function findCheaperModel(
  line: WorkloadLine,
  currentPricing: ModelPricing,
): ModelPricing {
  const currentRank = getTierRank(currentPricing.tier);

  const minimumAllowedRank = getMinimumAllowedRank(
    line.qualityRequirement,
  );

  const candidates = modelPricingCatalog.filter(
    (model) =>
      model.provider === line.provider &&
      model.modelId !== currentPricing.modelId &&
      getTierRank(model.tier) >= minimumAllowedRank &&
      getTierRank(model.tier) < currentRank,
  );

  if (candidates.length === 0) {
    return currentPricing;
  }

  const rankedCandidates = candidates
    .map((candidate) => ({
      model: candidate,
      cost: calculateRawCost(line, candidate, {
        applyCaching: true,
        applyBatch: true,
      }),
    }))
    .sort((a, b) => a.cost - b.cost);

  const cheapest = rankedCandidates[0];

  if (!cheapest) {
    return currentPricing;
  }

  const currentCost = calculateRawCost(
    line,
    currentPricing,
    {
      applyCaching: true,
      applyBatch: true,
    },
  );

  return cheapest.cost < currentCost
    ? cheapest.model
    : currentPricing;
}

// Returns the three cheapest quality-compatible models
// using the same optimization assumptions for every model.
function getTopModelRecommendations(
  line: WorkloadLine,
): ModelRecommendation[] {
  const currentPricing = getModelPricing(
    line.provider,
    line.modelId,
  );

  const currentOptimizedCost =
    calculateRawCost(line, currentPricing, {
      applyCaching: true,
      applyBatch: true,
    }) *
    (1 - METERLINE_DISCOUNT / 100);

  const minimumAllowedRank = getMinimumAllowedRank(
    line.qualityRequirement,
  );

  return modelPricingCatalog
    .filter(
      (model) =>
        model.provider === line.provider &&
        getTierRank(model.tier) >= minimumAllowedRank,
    )
    .map((model) => {
      const estimatedMonthlyCost =
        calculateRawCost(line, model, {
          applyCaching: true,
          applyBatch: true,
        }) *
        (1 - METERLINE_DISCOUNT / 100);

      const estimatedMonthlySavings =
        currentOptimizedCost - estimatedMonthlyCost;

      return {
        provider: model.provider,
        modelId: model.modelId,
        displayName: model.displayName,
        tier: model.tier,
        estimatedMonthlyCost: roundCost(
          estimatedMonthlyCost,
        ),
        estimatedMonthlySavings: roundCost(
          estimatedMonthlySavings,
        ),
        savingsPercentage:
          currentOptimizedCost > 0
            ? roundCost(
                (estimatedMonthlySavings /
                  currentOptimizedCost) *
                  100,
              )
            : 0,
        pricingSource: model.pricingSource,
      };
    })
    .sort(
      (a, b) =>
        a.estimatedMonthlyCost - b.estimatedMonthlyCost,
    )
    .slice(0, 3);
}

function calculateLineCost(
  line: WorkloadLine,
): WorkloadCostResult {
  const currentPricing = getModelPricing(
    line.provider,
    line.modelId,
  );

  // Stage 1: Current cost without optimization.
  const currentCost = calculateRawCost(
    line,
    currentPricing,
    {
      applyCaching: false,
      applyBatch: false,
    },
  );

  // Stage 2: Prompt caching.
  const cachingCost = calculateRawCost(
    line,
    currentPricing,
    {
      applyCaching: true,
      applyBatch: false,
    },
  );

  // Stage 3: Batch processing.
  const batchCost = calculateRawCost(
    line,
    currentPricing,
    {
      applyCaching: true,
      applyBatch: true,
    },
  );

  // Stage 4: Quality-compatible model downgrade.
  const recommendedPricing = findCheaperModel(
    line,
    currentPricing,
  );

  const modelOptimizedCost = calculateRawCost(
    line,
    recommendedPricing,
    {
      applyCaching: true,
      applyBatch: true,
    },
  );

  // Stage 5: Assumed Meterline capacity discount.
  const finalCost =
    modelOptimizedCost *
    (1 - METERLINE_DISCOUNT / 100);

  const reasons: string[] = [];

  if (cachingCost < currentCost) {
    reasons.push(
      "Prompt caching reduces eligible input-token costs.",
    );
  }

  if (batchCost < cachingCost) {
    reasons.push(
      `Batch processing applies a ${currentPricing.batchDiscountPercentage ?? 0}% discount to eligible uncached usage.`,
    );
  }

  if (recommendedPricing.modelId !== currentPricing.modelId) {
    reasons.push(
      `A cheaper ${recommendedPricing.tier}-tier model is available from the same provider.`,
    );
  }

  reasons.push(
    `An assumed ${METERLINE_DISCOUNT}% Meterline committed-capacity discount is applied.`,
  );

  if (line.qualityRequirement === "must_stay_frontier") {
    reasons.push(
      "Model downgrade was disabled because the workload requires frontier quality.",
    );
  }

  return {
    provider: line.provider,
    originalModel: line.modelId,
    requestsPerMonth: line.requestsPerMonth,

    currentMonthlyCost: roundCost(currentCost),
    afterCachingCost: roundCost(cachingCost),
    afterBatchCost: roundCost(batchCost),
    afterModelOptimizationCost: roundCost(
      modelOptimizedCost,
    ),
    optimizedMonthlyCost: roundCost(finalCost),

    savingsByLever: {
      caching: roundCost(currentCost - cachingCost),
      batch: roundCost(cachingCost - batchCost),
      modelDowngrade: roundCost(
        batchCost - modelOptimizedCost,
      ),
      committedCapacity: roundCost(
        modelOptimizedCost - finalCost,
      ),
    },

    recommendedModel: recommendedPricing.modelId,
    reasons,
    pricingSource: recommendedPricing.pricingSource,
  };
}

export function calculateOptimization(
  workload: Workload,
): OptimizationResult {
  const lines = workload.lines.map(calculateLineCost);

  const currentMonthlyCost = roundCost(
    lines.reduce(
      (total, line) => total + line.currentMonthlyCost,
      0,
    ),
  );

  const optimizedMonthlyCost = roundCost(
    lines.reduce(
      (total, line) => total + line.optimizedMonthlyCost,
      0,
    ),
  );

  const monthlySavings = roundCost(
    currentMonthlyCost - optimizedMonthlyCost,
  );

  const annualSavings = roundCost(monthlySavings * 12);

  const totalSavingsPercentage =
    currentMonthlyCost > 0
      ? roundCost(
          (monthlySavings / currentMonthlyCost) * 100,
        )
      : 0;

  // Recommendations are shown only for a single workload line
  // to avoid mixing different workload types.
  const recommendations =
    lines.length === 1
      ? getTopModelRecommendations(workload.lines[0]!)
      : [];

  return {
    currentMonthlyCost,
    optimizedMonthlyCost,
    monthlySavings,
    annualSavings,
    totalSavingsPercentage,
    lines,
    recommendations,
    assumptions: [
      "Pricing is calculated using the locally maintained model pricing catalog.",
      "Caching applies only to the repeated-prefix percentage of input tokens.",
      "Batch discounts apply only to eligible uncached input tokens and eligible output tokens.",
      "Caching and batch discounts are not stacked on the same input tokens.",
      "Model downgrades are restricted to lower tiers from the same provider.",
      "Model recommendations are limited to the same provider and use estimated model tiers.",
      "Model tiers are estimates, not guarantees of equivalent task quality.",
      "Model recommendations compare costs using the same caching, batch, and committed-capacity assumptions.",
      "Meterline committed capacity uses an assumed 20% discount, not a confirmed commercial quote.",
      "All costs are estimates in USD and exclude taxes and other provider fees.",
    ],
  };
}

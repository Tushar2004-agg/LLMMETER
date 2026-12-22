
import { z } from "zod";

const inferredFieldSchema = z.enum([
  "provider",
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixPercentage",
  "batchEligiblePercentage",
]);

const parsedWorkloadLineSchema = z
  .object({
    provider: z.string().trim().min(1).max(100),
    modelId: z.string().trim().min(1).max(100),

    requestsPerMonth: z.number().int().positive(),
    inputTokens: z.number().int().positive(),
    outputTokens: z.number().int().nonnegative(),

    taskType: z.enum([
      "chat",
      "classification_extraction",
      "summarization",
      "code_generation",
      "rag_qa",
      "agentic",
    ]),

    qualityRequirement: z.enum([
      "must_stay_frontier",
      "good_enough",
      "cheapest_that_works",
    ]),

    repeatedPrefixPercentage: z.number().min(0).max(100),
    batchEligiblePercentage: z.number().min(0).max(100),

    inferredFields: z.array(inferredFieldSchema).max(9),
  })
  .strict();

export const parsedWorkloadSchema = z
  .object({
    lines: z.array(parsedWorkloadLineSchema).min(1).max(20),
  })
  .strict();

export type ParsedWorkload = z.infer<typeof parsedWorkloadSchema>;

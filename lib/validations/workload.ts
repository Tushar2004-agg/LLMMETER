
import { z } from "zod";

export const providers = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Hosted Open Weight",
] as const;

export const taskTypes = [
  "chat",
  "classification_extraction",
  "summarization",
  "code_generation",
  "rag_qa",
  "agentic",
] as const;

export const qualityRequirements = [
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
] as const;

export const workloadLineSchema = z
  .object({
    provider: z.enum(providers),

    modelId: z
      .string()
      .trim()
      .min(1, "Model is required")
      .max(100, "Model ID is too long"),

    requestsPerMonth: z
      .number()
      .finite()
      .int()
      .min(1, "At least 1 request is required")
      .max(100_000_000, "Request limit exceeded"),

    inputTokens: z
      .number()
      .finite()
      .int()
      .min(1, "Input tokens must be at least 1")
      .max(10_000_000, "Input token limit exceeded"),

    outputTokens: z
      .number()
      .finite()
      .int()
      .min(0, "Output tokens cannot be negative")
      .max(10_000_000, "Output token limit exceeded"),

    taskType: z.enum(taskTypes),

    qualityRequirement: z.enum(qualityRequirements),

    repeatedPrefixPercentage: z
      .number()
      .finite()
      .min(0, "Caching percentage cannot be negative")
      .max(100, "Caching percentage cannot exceed 100"),

    batchEligiblePercentage: z
      .number()
      .finite()
      .min(0, "Batch percentage cannot be negative")
      .max(100, "Batch percentage cannot exceed 100"),
  })
  .strict();

export const workloadSchema = z
  .object({
    lines: z
      .array(workloadLineSchema)
      .min(1, "At least one workload line is required")
      .max(20, "Maximum 20 workload lines are allowed"),
  })
  .strict();

export type WorkloadLine = z.infer<typeof workloadLineSchema>;

export type Workload = z.infer<typeof workloadSchema>;

export const intakeRequestSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(10, "Please enter at least 10 characters")
      .max(5000, "Description cannot exceed 5000 characters"),
  })
  .strict();

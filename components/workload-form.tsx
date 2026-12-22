
"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import OptimizationResults from "@/components/optimization-results";

import { workloadSchema } from "@/lib/validations/workload";
import { calculateOptimization } from "@/lib/pricing/calculate-cost";

import type { OptimizationResult } from "@/lib/pricing/calculate-cost";
import type { Workload } from "@/lib/validations/workload";

const providers = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Hosted Open Weight",
];

const models: Record<string, string[]> = {
  OpenAI: ["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6-luna"],
  Anthropic: [
    "claude-opus-5-5",
    "claude-sonnet-5-5",
    "claude-haiku-5-5",
  ],
  "Google Gemini": [
    "gemini-2.5-pro",
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
  ],
  Mistral: [
    "mistral-large-4",
    "mistral-small-4",
    "ministral-3-3b",
  ],
  DeepSeek: ["deepseek-v4-pro", "deepseek-flash"],
  "Hosted Open Weight": [
    "zai-org/GLM-5.3",
    "ricursive-ai/Ripple-65B-Preview",
    "zai-org/GLM-5.3-Flash",
  ],
};

const STORAGE_KEY = "llmmeter-workload";

function getSavedFormData() {
  const defaults = {
    provider: "OpenAI",
    modelId: "gpt-6.3-astra",
    requests: "100000",
    inputTokens: "1000",
    outputTokens: "500",
    taskType: "chat",
    quality: "good_enough",
    caching: "0",
    batch: "0",
  };

  if (typeof window === "undefined") {
    return defaults;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return defaults;

    const data = JSON.parse(saved);

    const provider = providers.includes(data.provider)
      ? data.provider
      : defaults.provider;

    return {
      provider,
      modelId: models[provider].includes(data.modelId)
        ? data.modelId
        : models[provider][0],
      requests:
        typeof data.requests === "string"
          ? data.requests
          : defaults.requests,
      inputTokens:
        typeof data.inputTokens === "string"
          ? data.inputTokens
          : defaults.inputTokens,
      outputTokens:
        typeof data.outputTokens === "string"
          ? data.outputTokens
          : defaults.outputTokens,
      taskType:
        typeof data.taskType === "string"
          ? data.taskType
          : defaults.taskType,
      quality:
        typeof data.quality === "string"
          ? data.quality
          : defaults.quality,
      caching:
        typeof data.caching === "string"
          ? data.caching
          : defaults.caching,
      batch:
        typeof data.batch === "string"
          ? data.batch
          : defaults.batch,
    };
  } catch {
    return defaults;
  }
}

export default function WorkloadForm() {
  const [initialData] = useState(getSavedFormData);

  const [provider, setProvider] = useState(initialData.provider);
  const [modelId, setModelId] = useState(initialData.modelId);

  const [requests, setRequests] = useState(initialData.requests);
  const [inputTokens, setInputTokens] = useState(initialData.inputTokens);
  const [outputTokens, setOutputTokens] = useState(initialData.outputTokens);

  const [taskType, setTaskType] = useState(initialData.taskType);
  const [quality, setQuality] = useState(initialData.quality);

  const [caching, setCaching] = useState(initialData.caching);
  const [batch, setBatch] = useState(initialData.batch);

  const [result, setResult] = useState<OptimizationResult | null>(null);

  const [submittedWorkload, setSubmittedWorkload] =
    useState<Workload | null>(null);

  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    const formData = {
      provider,
      modelId,
      requests,
      inputTokens,
      outputTokens,
      taskType,
      quality,
      caching,
      batch,
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    } catch (error) {
      console.error("Could not save workload data:", error);
    }
  }, [
    provider,
    modelId,
    requests,
    inputTokens,
    outputTokens,
    taskType,
    quality,
    caching,
    batch,
  ]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrors([]);
    setResult(null);
    setSubmittedWorkload(null);

    const workload = {
      lines: [
        {
          provider,
          modelId,
          requestsPerMonth: Number(requests),
          inputTokens: Number(inputTokens),
          outputTokens: Number(outputTokens),
          taskType,
          qualityRequirement: quality,
          repeatedPrefixPercentage: Number(caching),
          batchEligiblePercentage: Number(batch),
        },
      ],
    };

    const validation = workloadSchema.safeParse(workload);

    if (!validation.success) {
      setErrors(validation.error.issues.map((issue) => issue.message));
      return;
    }

    try {
      const optimization = calculateOptimization(validation.data);

      setSubmittedWorkload(validation.data);
      setResult(optimization);

      console.log("Workload:", validation.data);
      console.log("Optimization result:", optimization);
    } catch (error) {
      console.error("Cost calculation failed:", error);

      setErrors([
        error instanceof Error
          ? error.message
          : "Unable to calculate optimization.",
      ]);
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border-slate-800 bg-slate-900 text-white">
        <CardHeader>
          <CardTitle className="text-2xl">
            Configure your LLM workload
          </CardTitle>

          <CardDescription className="text-slate-400">
            Enter your current AI usage details to calculate potential
            optimization opportunities.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="provider">AI Provider</Label>

                <select
                  id="provider"
                  name="provider"
                  value={provider}
                  onChange={(e) => {
                    const selectedProvider = e.target.value;

                    setProvider(selectedProvider);
                    setModelId(models[selectedProvider][0]);
                    setResult(null);
                    setSubmittedWorkload(null);
                    setErrors([]);
                  }}
                  className="h-10 w-full rounded-md border border-slate-700 bg-slate-950 px-3 text-sm"
                >
                  {providers.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="modelId">Model</Label>

                <select
                  id="modelId"
                  name="modelId"
                  value={modelId}
                  onChange={(e) => {
                    setModelId(e.target.value);
                    setResult(null);
                    setSubmittedWorkload(null);
                    setErrors([]);
                  }}
                  className="h-10 w-full rounded-md border border-slate-700 bg-slate-950 px-3 text-sm"
                >
                  {models[provider].map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="requests">Requests per month</Label>

                <Input
                  id="requests"
                  name="requests"
                  type="number"
                  min="1"
                  max="100000000"
                  value={requests}
                  onChange={(e) => {
                    setRequests(e.target.value);
                    setResult(null);
                    setSubmittedWorkload(null);
                  }}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="inputTokens">
                  Average input tokens per request
                </Label>

                <Input
                  id="inputTokens"
                  name="inputTokens"
                  type="number"
                  min="1"
                  max="10000000"
                  value={inputTokens}
                  onChange={(e) => {
                    setInputTokens(e.target.value);
                    setResult(null);
                    setSubmittedWorkload(null);
                  }}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="outputTokens">
                  Average output tokens per request
                </Label>

                <Input
                  id="outputTokens"
                  name="outputTokens"
                  type="number"
                  min="0"
                  max="10000000"
                  value={outputTokens}
                  onChange={(e) => {
                    setOutputTokens(e.target.value);
                    setResult(null);
                    setSubmittedWorkload(null);
                  }}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="taskType">Task type</Label>

                <select
                  id="taskType"
                  name="taskType"
                  value={taskType}
                  onChange={(e) => {
                    setTaskType(e.target.value);
                    setResult(null);
                    setSubmittedWorkload(null);
                  }}
                  className="h-10 w-full rounded-md border border-slate-700 bg-slate-950 px-3 text-sm"
                >
                  <option value="chat">Chat</option>
                  <option value="classification_extraction">
                    Classification / Extraction
                  </option>
                  <option value="summarization">Summarization</option>
                  <option value="code_generation">Code Generation</option>
                  <option value="rag_qa">RAG / Q&A</option>
                  <option value="agentic">Agentic</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quality">Quality requirement</Label>

                <select
                  id="quality"
                  name="quality"
                  value={quality}
                  onChange={(e) => {
                    setQuality(e.target.value);
                    setResult(null);
                    setSubmittedWorkload(null);
                  }}
                  className="h-10 w-full rounded-md border border-slate-700 bg-slate-950 px-3 text-sm"
                >
                  <option value="must_stay_frontier">
                    Must stay frontier
                  </option>
                  <option value="good_enough">Good enough</option>
                  <option value="cheapest_that_works">
                    Cheapest that works
                  </option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="caching">Repeated prompt prefix (%)</Label>

                <Input
                  id="caching"
                  name="caching"
                  type="number"
                  min="0"
                  max="100"
                  value={caching}
                  onChange={(e) => {
                    setCaching(e.target.value);
                    setResult(null);
                    setSubmittedWorkload(null);
                  }}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch">Batch eligible requests (%)</Label>

                <Input
                  id="batch"
                  name="batch"
                  type="number"
                  min="0"
                  max="100"
                  value={batch}
                  onChange={(e) => {
                    setBatch(e.target.value);
                    setResult(null);
                    setSubmittedWorkload(null);
                  }}
                  required
                />
              </div>
            </div>

            {errors.length > 0 && (
              <div
                className="rounded-lg border border-red-800 bg-red-950/40 p-4 text-sm text-red-300"
                role="alert"
              >
                <p className="mb-2 font-semibold">
                  Please correct the following:
                </p>

                <ul className="list-disc space-y-1 pl-5">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-cyan-400 font-semibold text-slate-950 hover:bg-cyan-300"
            >
              Calculate my LLM savings
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && submittedWorkload && (
        <OptimizationResults
          result={result}
          workload={submittedWorkload}
        />
      )}
    </div>
  );
}

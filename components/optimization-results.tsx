
"use client"

import { useState } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import type { OptimizationResult } from "@/lib/pricing/calculate-cost"
import SavingsChart from "@/components/savings-chart"
import LeadCapture from "@/components/lead-capture"
import type { Workload } from "@/lib/validations/workload"

type OptimizationResultsProps = {
  result: OptimizationResult
  workload: Workload
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value)
}

export default function OptimizationResults({
  result,
  workload,
}: OptimizationResultsProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [publicUrl, setPublicUrl] = useState("")
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)

  async function handleSaveReport() {
    setIsSaving(true)
    setError("")
    setPublicUrl("")
    setCopied(false)

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workload,
          results: result,
          currentMonthlyCost: result.currentMonthlyCost,
          optimizedMonthlyCost: result.optimizedMonthlyCost,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success || !data.publicUrl) {
        throw new Error(data.error || "Unable to save your report.")
      }

      setPublicUrl(data.publicUrl)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving your report."
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl)
      setCopied(true)
    } catch {
      setError("Unable to copy the link. Please copy it manually.")
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">
          Your optimization results
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Estimated savings based on your workload and the configured pricing
          catalog.
        </p>
      </div>

      <SavingsChart lines={result.lines} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-slate-800 bg-slate-900 text-white">
          <CardHeader>
            <CardDescription>Current monthly cost</CardDescription>
            <CardTitle className="text-2xl">
              {formatCurrency(result.currentMonthlyCost)}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="border-slate-800 bg-slate-900 text-white">
          <CardHeader>
            <CardDescription>Optimized monthly cost</CardDescription>
            <CardTitle className="text-2xl text-cyan-400">
              {formatCurrency(result.optimizedMonthlyCost)}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="border-slate-800 bg-slate-900 text-white">
          <CardHeader>
            <CardDescription>Monthly savings</CardDescription>
            <CardTitle className="text-2xl text-green-400">
              {formatCurrency(result.monthlySavings)}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="border-slate-800 bg-slate-900 text-white">
          <CardHeader>
            <CardDescription>Annual savings</CardDescription>
            <CardTitle className="text-2xl text-green-400">
              {formatCurrency(result.annualSavings)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <LeadCapture
        monthlySavings={result.monthlySavings}
        currentMonthlyCost={result.currentMonthlyCost}
      />

      {/* Save and Share Report */}
      <Card className="border-slate-800 bg-slate-900 text-white">
        <CardHeader>
          <CardTitle>Save & Share your report</CardTitle>
          <CardDescription className="text-slate-400">
            Save your optimization results and generate a public link that
            you can share with others.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {!publicUrl && (
            <Button
              onClick={handleSaveReport}
              disabled={isSaving}
              className="bg-cyan-500 text-slate-950 hover:bg-cyan-400"
            >
              {isSaving ? "Saving report..." : "Save & Share Report"}
            </Button>
          )}

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          {publicUrl && (
            <div className="space-y-3">
              <p className="text-sm font-medium text-green-400">
                Your report has been saved successfully!
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="min-w-0 flex-1">
                  <Label
                    htmlFor="public-report-url"
                    className="sr-only"
                  >
                    Public report URL
                  </Label>

                  <input
                    id="public-report-url"
                    name="publicReportUrl"
                    type="text"
                    readOnly
                    value={publicUrl}
                    className="w-full min-w-0 rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-300"
                  />
                </div>

                <Button
                  onClick={handleCopyLink}
                  variant="outline"
                  className="border-slate-700 text-white hover:bg-slate-800"
                >
                  {copied ? "Copied!" : "Copy Link"}
                </Button>
              </div>

              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm text-cyan-400 underline underline-offset-4 hover:text-cyan-300"
              >
                View public report
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      {result.recommendations.length > 0 && (
        <Card className="border-slate-800 bg-slate-900 text-white">
          <CardHeader>
            <CardTitle>Top 3 model recommendations</CardTitle>
            <CardDescription className="text-slate-400">
              Lowest estimated costs among eligible models from your current
              provider, using the selected quality requirement.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {result.recommendations.map((model, index) => (
              <div
                key={model.modelId}
                className="rounded-lg border border-slate-800 bg-slate-950 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      Option {index + 1}
                    </p>

                    <h3 className="mt-1 font-semibold text-white">
                      {model.displayName}
                    </h3>

                    <p className="text-sm text-slate-400">
                      {model.provider} · {model.tier} tier
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      Estimated monthly cost
                    </p>
                    <p className="text-lg font-bold text-cyan-400">
                      {formatCurrency(model.estimatedMonthlyCost)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500">
                      Estimated monthly savings
                    </p>
                    <p className="mt-1 font-semibold text-green-400">
                      {formatCurrency(model.estimatedMonthlySavings)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Savings percentage
                    </p>
                    <p className="mt-1 font-semibold text-green-400">
                      {model.savingsPercentage.toFixed(2)}%
                    </p>
                  </div>
                </div>

                <a
                  href={model.pricingSource}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-sm text-cyan-400 underline underline-offset-4 hover:text-cyan-300"
                >
                  View pricing source
                </a>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="border-slate-800 bg-slate-900 text-white">
        <CardHeader>
          <CardTitle>Optimization breakdown</CardTitle>
          <CardDescription className="text-slate-400">
            Estimated savings from each optimization lever.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {result.lines.map((line, index) => (
            <div
              key={`${line.provider}-${line.originalModel}-${index}`}
              className="space-y-4"
            >
              <div>
                <h3 className="font-semibold">
                  {line.provider} — {line.originalModel}
                </h3>

                <p className="text-sm text-slate-400">
                  Recommended model: {line.recommendedModel}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-950 p-3">
                  <p className="text-sm text-slate-400">
                    Prompt caching savings
                  </p>
                  <p className="mt-1 font-semibold text-cyan-400">
                    {formatCurrency(line.savingsByLever.caching)}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-950 p-3">
                  <p className="text-sm text-slate-400">
                    Batch processing savings
                  </p>
                  <p className="mt-1 font-semibold text-cyan-400">
                    {formatCurrency(line.savingsByLever.batch)}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-950 p-3">
                  <p className="text-sm text-slate-400">
                    Model downgrade savings
                  </p>
                  <p className="mt-1 font-semibold text-cyan-400">
                    {formatCurrency(line.savingsByLever.modelDowngrade)}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-950 p-3">
                  <p className="text-sm text-slate-400">
                    Committed capacity savings
                  </p>
                  <p className="mt-1 font-semibold text-cyan-400">
                    {formatCurrency(line.savingsByLever.committedCapacity)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 font-medium">Why these changes?</p>

                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-400">
                  {line.reasons.map((reason, reasonIndex) => (
                    <li key={reasonIndex}>{reason}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-slate-800 bg-slate-900 text-white">
        <CardHeader>
          <CardTitle>Calculation assumptions</CardTitle>
        </CardHeader>

        <CardContent>
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-400">
            {result.assumptions.map((assumption, index) => (
              <li key={index}>{assumption}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <p className="text-xs text-slate-500">
        All amounts are estimates in USD. Model quality equivalence and
        committed-capacity discounts are assumptions, not guaranteed outcomes.
      </p>
    </div>
  )
}

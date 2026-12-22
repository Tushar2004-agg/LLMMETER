
"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { WorkloadCostResult } from "@/lib/pricing/calculate-cost";

type SavingsChartProps = {
  lines: WorkloadCostResult[];
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default function SavingsChart({ lines }: SavingsChartProps) {
  const totals = lines.reduce(
    (accumulator, line) => ({
      caching: accumulator.caching + line.savingsByLever.caching,
      batch: accumulator.batch + line.savingsByLever.batch,
      modelDowngrade:
        accumulator.modelDowngrade + line.savingsByLever.modelDowngrade,
      committedCapacity:
        accumulator.committedCapacity +
        line.savingsByLever.committedCapacity,
    }),
    {
      caching: 0,
      batch: 0,
      modelDowngrade: 0,
      committedCapacity: 0,
    },
  );

  const chartData = [
    {
      name: "Prompt caching",
      savings: Number(totals.caching.toFixed(2)),
    },
    {
      name: "Batch processing",
      savings: Number(totals.batch.toFixed(2)),
    },
    {
      name: "Model downgrade",
      savings: Number(totals.modelDowngrade.toFixed(2)),
    },
    {
      name: "Committed capacity",
      savings: Number(totals.committedCapacity.toFixed(2)),
    },
  ];

  return (
    <Card className="border-slate-800 bg-slate-900 text-white">
      <CardHeader>
        <CardTitle>Savings contribution</CardTitle>

        <CardDescription className="text-slate-400">
          Estimated monthly savings from each optimization strategy.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#334155"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                stroke="#94a3b8"
                tick={{ fill: "#cbd5e1", fontSize: 11 }}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={65}
              />

              <YAxis
                stroke="#94a3b8"
                tick={{ fill: "#cbd5e1", fontSize: 12 }}
                tickFormatter={(value: number) => `$${value}`}
              />

              <Tooltip
                formatter={(value) => [
                  currencyFormatter.format(Number(value ?? 0)),
                  "Estimated savings",
                ]}
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  color: "#ffffff",
                }}
              />

              <Bar
                dataKey="savings"
                fill="#22d3ee"
                radius={[6, 6, 0, 0]}
                maxBarSize={65}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

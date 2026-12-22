
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: report } = await supabaseAdmin
    .from("reports")
    .select("public_id, monthly_savings, annual_savings")
    .eq("public_id", id)
    .maybeSingle();

  if (!report) {
    return {
      title: "Report Not Found | Meterline",
    };
  }

  const monthlySavings = Number(report.monthly_savings).toFixed(2);
  const annualSavings = Number(report.annual_savings).toFixed(2);

  const title = `Save $${monthlySavings}/month on LLM costs`;
  const description = `See how this AI workload can save $${annualSavings} annually with Meterline.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: `/results/${id}`,
      images: [`/results/${id}/opengraph-image`],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/results/${id}/opengraph-image`],
    },
  };
}

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export default async function PublicReportPage({ params }: Props) {
  const { id } = await params;

  const { data: report, error } = await supabaseAdmin
    .from("reports")
    .select(
      "public_id, workload, results, current_monthly_cost, optimized_monthly_cost, monthly_savings, annual_savings, created_at",
    )
    .eq("public_id", id)
    .maybeSingle();

  if (error || !report) {
    notFound();
  }

  const workload = report.workload as {
    lines?: Array<{
      provider?: string;
      modelId?: string;
      requestsPerMonth?: number;
      taskType?: string;
    }>;
  };

  const lines = workload?.lines ?? [];

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
            Meterline
          </p>

          <h1 className="mt-4 text-4xl font-bold tracking-tight">
            Your LLM Cost Optimization Report
          </h1>

          <p className="mt-3 text-slate-400">
            A breakdown of your workload and potential AI cost savings.
          </p>
        </header>

        <section className="grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Current monthly cost</p>
            <p className="mt-3 text-3xl font-bold">
              {formatCurrency(Number(report.current_monthly_cost))}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Optimized monthly cost</p>
            <p className="mt-3 text-3xl font-bold text-cyan-400">
              {formatCurrency(Number(report.optimized_monthly_cost))}
            </p>
          </div>

          <div className="rounded-2xl border border-cyan-800 bg-cyan-950/30 p-6">
            <p className="text-sm text-cyan-300">Monthly savings</p>
            <p className="mt-3 text-3xl font-bold text-cyan-400">
              {formatCurrency(Number(report.monthly_savings))}
            </p>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">Potential annual savings</p>
          <p className="mt-2 text-4xl font-bold">
            {formatCurrency(Number(report.annual_savings))}
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Workload breakdown</h2>

          {lines.length === 0 ? (
            <p className="mt-4 text-slate-400">
              No workload details are available.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {lines.map((line, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        {line.provider ?? "Unknown provider"}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {line.modelId ?? "Unknown model"}
                      </p>
                    </div>

                    <span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-cyan-300">
                      {Number(line.requestsPerMonth ?? 0).toLocaleString()}{" "}
                      requests/month
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-400">
                    Task: {line.taskType ?? "Not specified"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-14 border-t border-slate-800 pt-6 text-sm text-slate-400">
          <p>
            Generated on{" "}
            {new Date(report.created_at).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
          <p className="mt-2">
            Shared publicly through Meterline. Personal contact details are
            not displayed.
          </p>
        </footer>
      </div>
    </main>
  );
}

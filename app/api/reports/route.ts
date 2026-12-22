
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const reportSchema = z
  .object({
    email: z.string().trim().email().max(254).optional(),
    companyName: z.string().trim().max(150).optional(),
    role: z.string().trim().max(100).optional(),
    monthlySpendBand: z.string().max(50).optional(),

    workload: z.object({
      lines: z.array(z.unknown()).min(1).max(20),
    }),

    results: z.record(z.string(), z.unknown()),

    currentMonthlyCost: z.number().finite().min(0).max(1_000_000_000),
    optimizedMonthlyCost: z.number().finite().min(0).max(1_000_000_000),
  })
  .refine(
    (data) =>
      data.optimizedMonthlyCost <= data.currentMonthlyCost,
    {
      message: "Optimized cost cannot exceed current cost.",
      path: ["optimizedMonthlyCost"],
    },
  );

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const validation = reportSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid report data.",
          details: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const report = validation.data;

    // Calculate savings on the server
    const monthlySavings =
      report.currentMonthlyCost - report.optimizedMonthlyCost;

    const annualSavings = monthlySavings * 12;

    // Save report in Supabase
    const { data, error } = await supabaseAdmin
      .from("reports")
      .insert({
        email: report.email ?? null,
        company_name: report.companyName ?? null,
        role: report.role ?? null,
        monthly_spend_band: report.monthlySpendBand ?? null,
        workload: report.workload,
        results: report.results,
        current_monthly_cost: report.currentMonthlyCost,
        optimized_monthly_cost: report.optimizedMonthlyCost,
        monthly_savings: monthlySavings,
        annual_savings: annualSavings,
      })
      .select("id, public_id")
      .single();

    if (error) {
      console.error("Report creation failed:", error);

      return NextResponse.json(
        {
          success: false,
          error: "Unable to save your report. Please try again.",
        },
        { status: 500 },
      );
    }

    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    ).replace(/\/$/, "");

    const publicUrl = `${baseUrl}/results/${data.public_id}`;

    return NextResponse.json(
      {
        success: true,
        message: "Your report has been saved successfully.",
        reportId: data.id,
        publicId: data.public_id,
        publicUrl,
        savings: {
          monthly: monthlySavings,
          annual: annualSavings,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Report API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong while saving your report.",
      },
      { status: 500 },
    );
  }
}

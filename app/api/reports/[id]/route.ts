
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const idSchema = z.string().uuid();

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!idSchema.safeParse(id).success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid report link.",
        },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from("reports")
      .select(
        "public_id, workload, results, current_monthly_cost, optimized_monthly_cost, monthly_savings, annual_savings, created_at",
      )
      .eq("public_id", id)
      .maybeSingle();

    if (error) {
      console.error("Public report fetch failed:", error);

      return NextResponse.json(
        {
          success: false,
          error: "Unable to load this report.",
        },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          error: "Report not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      report: data,
    });
  } catch (error) {
    console.error("Public report API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong.",
      },
      { status: 500 },
    );
  }
}

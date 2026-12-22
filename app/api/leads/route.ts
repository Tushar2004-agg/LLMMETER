
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createHash } from "crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendLeadConfirmation } from "@/services/email/send-lead-email";

export const runtime = "nodejs";

const leadSchema = z.object({
  email: z.string().trim().email().max(254),
  companyName: z.string().trim().max(150).optional(),
  role: z.string().trim().max(100).optional(),
  monthlySpendBand: z.string().max(50).optional(),
  reportId: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const validation = leadSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide a valid email address.",
        },
        { status: 400 },
      );
    }

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const hashedIp = createHash("sha256")
      .update(ipAddress)
      .digest("hex");

    // Rate limit: 5 submissions per hour
    const { data: allowed, error: rateError } =
      await supabaseAdmin.rpc("consume_api_rate_limit", {
        p_key: `lead:${hashedIp}`,
        p_window_seconds: 3600,
        p_max_requests: 5,
      });

    if (rateError) {
      console.error("Lead rate-limit check failed:", rateError);

      return NextResponse.json(
        {
          success: false,
          error: "Unable to process your request right now.",
        },
        { status: 503 },
      );
    }

    if (allowed !== true) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many submissions. Please try again later.",
        },
        { status: 429 },
      );
    }

    // Save lead in Supabase
    const { data, error } = await supabaseAdmin
      .from("leads")
      .insert({
        email: validation.data.email,
        company_name: validation.data.companyName ?? null,
        role: validation.data.role ?? null,
        monthly_spend_band:
          validation.data.monthlySpendBand ?? null,
        report_id: validation.data.reportId ?? null,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Lead creation failed:", error);

      return NextResponse.json(
        {
          success: false,
          error: "We couldn't save your details. Please try again.",
        },
        { status: 500 },
      );
    }

    // Send confirmation email
    let emailSent = false;

    try {
      await sendLeadConfirmation(validation.data.email);
      emailSent = true;
    } catch (emailError) {
      console.error("Lead confirmation email failed:", emailError);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your details have been saved successfully.",
        leadId: data.id,
        emailSent,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Lead API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong. Please try again.",
      },
      { status: 500 },
    );
  }
}

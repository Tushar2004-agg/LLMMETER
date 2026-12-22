
import { ImageResponse } from "next/og";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const alt = "Meterline LLM Cost Optimization Report";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: report } = await supabaseAdmin
    .from("reports")
    .select("monthly_savings, annual_savings")
    .eq("public_id", id)
    .maybeSingle();

  const monthly = Number(report?.monthly_savings ?? 0).toFixed(2);
  const annual = Number(report?.annual_savings ?? 0).toFixed(2);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#0f172a",
          color: "white",
          fontFamily: "Arial",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#22d3ee" }}>
          METERLINE
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 54,
            fontWeight: 700,
            marginTop: 35,
          }}
        >
          Optimize your LLM costs.
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 34,
            color: "#cbd5e1",
            marginTop: 25,
          }}
        >
          Estimated monthly savings
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 82,
            fontWeight: 700,
            color: "#22d3ee",
            marginTop: 10,
          }}
        >
          ${monthly}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 26,
            color: "#94a3b8",
            marginTop: 20,
          }}
        >
          ${annual} potential annual savings
        </div>
      </div>
    ),
    size
  );
}


"use client";

import { useState } from "react";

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

type LeadCaptureProps = {
  monthlySavings: number;
  currentMonthlyCost: number;
};

function getSpendBand(cost: number): string {
  if (cost < 1000) return "Under $1,000";
  if (cost < 5000) return "$1,000 - $5,000";
  if (cost < 10000) return "$5,000 - $10,000";
  if (cost < 50000) return "$10,000 - $50,000";
  return "$50,000+";
}

export default function LeadCapture({
  monthlySavings,
  currentMonthlyCost,
}: LeadCaptureProps) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          companyName,
          role,
          monthlySpendBand: getSpendBand(currentMonthlyCost),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to submit your details.",
        );
      }

      setSuccess(true);
      setMessage(
        data.emailSent
          ? "Thanks! Your details are saved and a confirmation email has been sent."
          : "Thanks! Your details are saved. Email confirmation could not be sent right now.",
      );

      setEmail("");
      setCompanyName("");
      setRole("");
    } catch (error) {
      setSuccess(false);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (monthlySavings <= 1000) {
    return null;
  }

  return (
    <Card className="border-cyan-800 bg-slate-900 text-white">
      <CardHeader>
        <p className="text-sm font-semibold text-cyan-400">
          METERLINE CONSULTATION
        </p>

        <CardTitle className="text-2xl">
          You&apos;re saving{" "}
          {`$${monthlySavings.toLocaleString("en-US", {
            maximumFractionDigits: 2,
          })}`}{" "}
          per month!
        </CardTitle>

        <CardDescription className="text-slate-400">
          Your workload shows significant optimization potential.
          Talk to our team to explore how Meterline can help you
          achieve these savings.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="lead-email">Work email *</Label>

            <Input
              id="lead-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lead-company">Company name</Label>

            <Input
              id="lead-company"
              name="companyName"
              autoComplete="organization"
              placeholder="Your company"
              value={companyName}
              onChange={(event) =>
                setCompanyName(event.target.value)
              }
              maxLength={150}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lead-role">Your role</Label>

            <Input
              id="lead-role"
              name="role"
              autoComplete="organization-title"
              placeholder="e.g. CTO, Developer, Founder"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              maxLength={100}
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-400 font-semibold text-slate-950 hover:bg-cyan-300"
          >
            {loading
              ? "Submitting..."
              : "Request a Meterline consultation"}
          </Button>

          {message && (
            <p
              role="status"
              className={`text-sm ${
                success ? "text-green-400" : "text-red-400"
              }`}
            >
              {message}
            </p>
          )}
        </form>

        <p className="mt-4 text-xs text-slate-500">
          Your information will only be used to respond to your
          consultation request.
        </p>
      </CardContent>
    </Card>
  );
}

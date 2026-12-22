
import "server-only";

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendLeadConfirmation(email: string) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is missing.");
  }

  const { error } = await resend.emails.send({
    from: "Meterline <onboarding@resend.dev>",
    to: email,
    subject: "Your LLM cost optimization request",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Your details have been received!</h2>
        <p>Thanks for exploring Meterline.</p>
        <p>We've received your request and will be in touch.</p>
        <p>Regards,<br/>Team Meterline</p>
      </div>
    `,
  });

  if (error) {
    console.error("Confirmation email failed:", error);
    throw new Error("Unable to send confirmation email.");
  }
}

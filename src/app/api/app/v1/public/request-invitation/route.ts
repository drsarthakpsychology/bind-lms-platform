import { z } from "zod";
import { saveCallRequest, saveEnquiry } from "@/lib/enquiry";
import { readCall } from "@/lib/front/call-request";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { RequestInvitationResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const long = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().max(40).optional(),
  status: z.enum(["student", "early_career", "practitioner", "other"]),
  message: z.string().max(2000).optional(),
  // The visitor ticked the policy box; anything else is refused (the website's rule).
  policyAccepted: z.literal(true),
});
/** "Ask for a call": a name and a number, the email only if they like. Nothing is accepted here. */
const call = z.strictObject({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(1).max(40),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
});

const LATER = "Something went wrong. Please try again.";

/**
 * POST /api/app/v1/public/request-invitation: somebody in the app asks to be called. Installed apps send the long
 * form with the policy box (source "app"); newer ones the short one, which is kept like the website's call form.
 */
export const POST = appRoute({ auth: "public" }, async ({ body, ip, limitStrict }): Promise<RequestInvitationResult> => {
  const input = await body(z.union([long, call]), 8192);
  // Same counter as the website form: 5 a minute per network.
  await limitStrict(`waitlist:${ip}`, 5);
  if ("policyAccepted" in input) {
    const r = await saveEnquiry({ name: input.name, email: input.email, phone: input.phone || null, status: input.status, message: input.message || null }, "app");
    if (!r.ok) throw new ApiFail("server_error", LATER);
    return { received: true };
  }
  const r = readCall({ name: input.name, phone: input.phone });
  if ("fault" in r) throw new ApiFail("bad_request", r.fault.error, { fields: [r.fault.field] });
  // One number a minute, whatever network it comes from.
  await limitStrict(`call-app:${r.input.phone.replace(/\D/g, "")}`, 2);
  if ((await saveCallRequest({ name: r.input.name, phone: r.input.phone, email: input.email })) !== "saved") throw new ApiFail("server_error", LATER);
  return { received: true };
});

import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { messageOf } from "@/components/front/menu";
import { siteView } from "@/components/front/plain-page";
import { withText } from "../../../public/front/fee.js";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
/** The email goes out after the answer (src/lib/auth/forgot.ts): time enough for a slow provider. */
export const maxDuration = 60;

/** One box: the email. The link comes by email at once; WhatsApp is there for who gets none. */
export default async function ForgotPasswordPage() {
  const v = await siteView();
  const whatsapp = withText(v.whatsapp, messageOf("/forgot-password", v));
  return (
    <AuthShell
      path="/forgot-password"
      title="Forgot password?"
      subtitle="We email you a link to set a new one."
      part="Your email"
    >
      <ForgotForm whatsapp={whatsapp} />
    </AuthShell>
  );
}

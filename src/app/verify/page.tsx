import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { certificateIdFrom } from "@/lib/certificates/id";
import { VerifyForm } from "./verify-form";

// The address printed on every certificate. Never indexed, like the check itself; no sign-in needed.
export const metadata: Metadata = { title: "Check a certificate", robots: { index: false, follow: false } };

/**
 * One box for the number on a certificate. It is a plain form that comes back
 * here (?number=), so it works without a script; this page then opens
 * /verify/<number>. Nothing is looked up here, so it can never list numbers
 * or hint at one.
 */
export default async function VerifyPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { number } = await searchParams;
  const typed = typeof number === "string" ? number.slice(0, 500) : undefined;
  const id = certificateIdFrom(typed);
  if (id) redirect(`/verify/${encodeURIComponent(id)}`);
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <VerifyForm typed={typed} />
      </main>
      <SiteFooter />
    </div>
  );
}

import type { Metadata } from "next";
import { VerifyLookup } from "./verify-lookup";

export const metadata: Metadata = {
  title: "Verify a credential — VIBHA School of Psychology",
  description: "Verify a VIBHA credential by roll number, credential ID or verification URL.",
};

export default function VerifyIndexPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background px-5">
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-4 py-10">
        <p className="text-eyebrow text-link">VIBHA School of Psychology</p>
        <h1 className="text-h2">Verify a credential</h1>
        <p className="text-small text-muted-foreground">Enter a roll number (VIBHA-000000), a credential ID, or a verification URL to confirm a credential.</p>
        <VerifyLookup />
      </main>
    </div>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Search, ShieldCheck, ShieldX } from "lucide-react";
import { resolveVerification, type LookupCredential } from "./actions";

function CategoryBadge({ category }: { category: LookupCredential["category"] }) {
  if (category === "membership") return <span className="rounded-full border-2 border-foreground bg-brand px-2 py-0.5 text-[0.6rem] font-bold text-brand-foreground">Membership</span>;
  if (category === "certificate") return <span className="rounded-full border-2 border-foreground/30 bg-muted px-2 py-0.5 text-[0.6rem] font-bold text-muted-foreground">Certificate</span>;
  return <span className="rounded-full border-2 border-foreground/30 bg-muted px-2 py-0.5 text-[0.6rem] font-bold text-muted-foreground">Badge</span>;
}

function CredentialResult({ c }: { c: LookupCredential }) {
  return (
    <a href={c.verifyUrl} target="_blank" rel="noreferrer" className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-foreground bg-card p-4 transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:hard-shadow-md">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold">{c.title}</p>
          <CategoryBadge category={c.category} />
          {c.status === "issued" ? (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-primary px-2 py-0.5 text-[0.6rem] font-bold text-primary-foreground"><ShieldCheck className="size-3" aria-hidden /> Verified</span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-card px-2 py-0.5 text-[0.6rem] font-bold text-destructive"><ShieldX className="size-3" aria-hidden /> Revoked</span>
          )}
        </div>
        <p className="mt-1 text-caption text-muted-foreground">{c.issued_at ? `Issued ${new Date(c.issued_at).toLocaleDateString()}` : "Not issued"}</p>
      </div>
      <span className="inline-flex items-center gap-1 text-xs font-bold text-link">
        View <ExternalLink className="size-3" aria-hidden />
      </span>
    </a>
  );
}

export function VerifyLookup() {
  const router = useRouter();
  const [input, setInput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [result, setResult] = React.useState<{ rollNumber: string; name: string; credentials: LookupCredential[] } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    const r = await resolveVerification(input);
    if (r.kind === "redirect") router.push(r.url);
    else if (r.kind === "list") {
      setResult({ rollNumber: r.rollNumber, name: r.name, credentials: r.credentials });
      setBusy(false);
    } else {
      setError(r.error);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Roll number, credential ID or URL"
              aria-label="Roll number, credential ID or URL"
              className="h-12 w-full rounded-full border-2 border-foreground bg-card pl-9 pr-3 text-small font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full border-2 border-foreground bg-primary px-5 text-sm font-bold text-primary-foreground hard-shadow-sm hover:-translate-y-0.5 hover:hard-shadow-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60"
          >
            <Search className="size-4" aria-hidden /> {busy ? "Checking…" : "Verify"}
          </button>
        </div>
        {error ? <p className="rounded-lg border-2 border-foreground/15 bg-muted/50 px-3 py-2 text-small font-semibold text-destructive">{error}</p> : null}
      </form>

      {result ? (
        <div className="space-y-3">
          <div className="rounded-2xl border-2 border-foreground bg-primary p-4 text-primary-foreground hard-shadow-sm">
            <p className="text-eyebrow text-primary-foreground/80">Roll number</p>
            <p className="font-mono text-h3 font-bold">{result.rollNumber}</p>
            <p className="text-small text-primary-foreground/80">{result.name} · {result.credentials.length} credential{result.credentials.length === 1 ? "" : "s"}</p>
          </div>
          <ul className="space-y-2">
            {result.credentials.map((c) => <li key={c.credential_id}><CredentialResult c={c} /></li>)}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { haptic } from "@/lib/haptics";
import { formatDateIST } from "@/lib/format";

interface SessionRow {
  id: string;
  peerEmail: string;
  role: string;
  status: string;
  createdAt: string;
}

/**
 * The role-play lobby: start a new session with a classmate (by email) or
 * rejoin an existing one.
 */
export function RolePlayLobby({
  sessions,
  recommendedPeer,
}: {
  sessions: SessionRow[];
  recommendedPeer?: { email: string; reason: string } | null;
}) {
  const router = useRouter();
  const [peerEmail, setPeerEmail] = React.useState("");
  const [role, setRole] = React.useState<"patient" | "clinician">("clinician");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !peerEmail.trim()) return;
    setBusy(true);
    setError(null);
    haptic("tap");
    try {
      const res = await fetch("/api/practice/roleplay/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ peerEmail: peerEmail.trim(), myRole: role }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(j?.error ?? "That did not start. Check the email and try again.");
        return;
      }
      const j = (await res.json()) as { sessionId: string };
      haptic("success");
      router.push(`/practice/role-play?session=${j.sessionId}`);
    } catch {
      setError("Connection lost. Nothing was sent. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Skill-matched partner suggestion */}
      {recommendedPeer ? (
        <div className="rounded-lg border-2 border-border bg-secondary/40 p-4">
          <p className="text-base font-semibold">A partner matched to your gaps</p>
          <p className="mt-1 text-small text-muted-foreground">{recommendedPeer.reason}</p>
          <button
            type="button"
            onClick={() => {
              setPeerEmail(recommendedPeer.email);
              haptic("tap");
              // The email is filled in below: go there, so the next step is in view.
              document.getElementById("peer-email")?.focus();
            }}
            className="mt-3 min-h-11 max-w-full rounded-md border-2 border-foreground bg-card px-3 py-1.5 text-left text-small font-semibold [overflow-wrap:anywhere] transition-transform active:translate-y-px"
          >
            Use {recommendedPeer.email}
          </button>
        </div>
      ) : null}

      <form onSubmit={create} className="space-y-3 rounded-lg border-2 border-border bg-card p-5 hard-shadow-sm">
        <p className="text-base font-semibold">Start a session</p>
        <div>
          <label htmlFor="peer-email" className="text-small font-medium">
            Your classmate&apos;s email
          </label>
          <input
            id="peer-email"
            type="email"
            value={peerEmail}
            onChange={(e) => setPeerEmail(e.target.value)}
            placeholder="name@example.com"
            autoComplete="off"
            autoCapitalize="none"
            inputMode="email"
            className="mt-1 min-h-11 w-full rounded-md border-2 border-border bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Your part">
          {(["clinician", "patient"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => { setRole(r); haptic("tap"); }}
              aria-pressed={role === r}
              className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border-2 px-3 py-2 text-small transition-transform active:translate-y-px ${
                role === r ? "border-foreground bg-primary font-semibold text-primary-foreground" : "border-border bg-background font-medium text-muted-foreground"
              }`}
            >
              {role === r ? <Check className="size-4 shrink-0" aria-hidden /> : null}
              I&apos;ll play the {r}
            </button>
          ))}
        </div>
        {error ? <p className="text-small text-destructive" role="alert">{error}</p> : null}
        <button
          type="submit"
          disabled={busy || !peerEmail.trim()}
          className="min-h-11 w-full rounded-md border-2 border-border bg-primary px-4 py-2.5 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px active:hard-shadow-none disabled:opacity-50"
        >
          {busy ? "Starting" : "Start role-play"}
        </button>
      </form>

      {sessions.length > 0 ? (
        <div>
          <h2 className="text-base font-semibold">Your sessions</h2>
          <ul className="mt-3 space-y-2">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/practice/role-play?session=${s.id}`}
                  className="flex min-h-14 items-center justify-between gap-3 rounded-lg border-2 border-border bg-card px-4 py-3 transition-transform hover:-translate-y-px active:translate-y-px"
                >
                  <div className="min-w-0">
                    <p className="text-small font-medium [overflow-wrap:anywhere]">{s.peerEmail}</p>
                    <p className="text-caption text-muted-foreground">
                      You play {s.role} · {formatDateIST(s.createdAt)}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-caption font-medium ${s.status === "active" ? "bg-status-success-bg text-status-success-fg" : "bg-secondary text-muted-foreground"}`}>
                    {s.status === "active" ? "Open" : s.status === "closed" || s.status === "ended" ? "Ended" : s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

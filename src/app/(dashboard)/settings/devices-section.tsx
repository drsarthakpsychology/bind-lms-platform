"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Globe, Smartphone } from "lucide-react";
import { Section, StatusWord, quietButton, textButton } from "@/components/ds";
import type { DeviceLine } from "@/lib/auth/my-devices";
import { signOutOneDevice, signOutOtherDevices } from "./device-actions";

/**
 * Settings, "Devices signed in" (admins only). Each browser and phone the
 * admin is signed in on, with when it was last used, and a way to sign out one
 * of them or all the others. Each button shows its pending state at once and
 * ignores a second tap while it works.
 */
export function DevicesSection({ lines, browsersReady }: { lines: DeviceLine[]; browsersReady: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const busyRef = React.useRef(false);
  const others = lines.filter((l) => !l.current);

  async function run(key: string, act: () => Promise<{ error: string | null }>) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(key);
    setError(null);
    try {
      const r = await act();
      if (r.error) setError(r.error);
      router.refresh();
    } catch {
      setError("That device was not signed out. Check your internet and try again.");
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }

  return (
    <Section id="devices" title="Devices signed in">
      <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {lines.map((l) => (
          <li key={`${l.kind}:${l.id}`} className="flex min-h-14 min-w-0 items-center gap-4 py-2">
            <span aria-hidden className="grid size-6 shrink-0 place-items-center text-foreground [&_svg]:size-5">
              {l.kind === "phone" ? <Smartphone /> : <Globe />}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="type-body font-semibold [overflow-wrap:anywhere]">{l.name}</span>
              <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{l.detail}</span>
            </span>
            {l.current ? (
              <StatusWord tone="ink">You are here</StatusWord>
            ) : (
              <button
                type="button"
                className={textButton}
                disabled={busy !== null}
                aria-busy={busy === `${l.kind}:${l.id}`}
                onClick={() => run(`${l.kind}:${l.id}`, () => signOutOneDevice(l.kind, l.id))}
              >
                {busy === `${l.kind}:${l.id}` ? "Signing out…" : "Sign out"}
              </button>
            )}
          </li>
        ))}
      </ul>
      {!browsersReady ? <p className="type-caption text-muted-foreground">Other browsers show here once the device list is ready.</p> : null}
      {others.length ? (
        <button type="button" className={quietButton} disabled={busy !== null} aria-busy={busy === "all"} onClick={() => run("all", signOutOtherDevices)}>
          {busy === "all" ? "Signing out…" : "Sign out all other devices"}
        </button>
      ) : null}
      {error ? (
        <p role="alert" className="type-small text-destructive">
          {error}
        </p>
      ) : null}
      <p className="type-caption text-muted-foreground">Up to 5 browsers and 5 phones. A new one signs out the oldest.</p>
    </Section>
  );
}

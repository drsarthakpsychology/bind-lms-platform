import { Platform } from "react-native";

import type { Credential } from "@/api/contract";
import { todayIST } from "@/clinic/logic";
import { config } from "@/lib/config";
import { onRealSignOut } from "@/lib/real-sign-out";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";

/**
 * The full-screen moments (certificate earned, streak kept): what is showing
 * now. One at a time; a certificate waits behind a streak panel.
 */
export type Moment = { kind: "cert"; cert: Credential } | { kind: "streak"; days: number };

export const moments = createStore<{ now: Moment | null; queue: Moment[] }>({ now: null, queue: [] });

// Signed out: a certificate or streak panel waiting to show belongs to that account.
onRealSignOut(() => moments.set({ now: null, queue: [] }));

export function showMoment(m: Moment): void {
  const s = moments.get();
  if (s.now) moments.set({ queue: [...s.queue, m] });
  else moments.set({ now: m });
}

export function closeMoment(): void {
  const [next, ...rest] = moments.get().queue;
  moments.set({ now: next ?? null, queue: rest });
}

/** Today in India time, "2026-11-16" (the app's one date rule; the phone's own zone must not shift a streak day). */
export function today(d = new Date()): string {
  return todayIST(d.getTime());
}

/**
 * Certificates already shown on this phone. The first look only remembers
 * what is there (a fresh install never replays old certificates); after
 * that, each new issued certificate is returned once.
 */
const CERT_KEY = "vibha.moments.certs";
export async function freshCertificates(certs: Credential[]): Promise<Credential[]> {
  const raw = await prefs.get(CERT_KEY).catch(() => null);
  const ids = certs.map((c) => c.credentialId);
  if (raw === null) {
    await prefs.set(CERT_KEY, JSON.stringify(ids)).catch(() => undefined);
    return [];
  }
  let seen: string[] = [];
  try {
    const v: unknown = JSON.parse(raw);
    if (Array.isArray(v)) seen = v.filter((x): x is string => typeof x === "string");
  } catch {
    seen = [];
  }
  const fresh = certs.filter((c) => !seen.includes(c.credentialId));
  if (fresh.length) await prefs.set(CERT_KEY, JSON.stringify([...seen, ...fresh.map((c) => c.credentialId)])).catch(() => undefined);
  return fresh;
}

/** Web mock builds only (screenshots): `?moment=cert|streak` plays a moment. */
export function devMoment(): string | null {
  if (Platform.OS !== "web" || config.apiMode !== "mock" || typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("moment");
}

import "server-only";
import { cookies } from "next/headers";
import type { Profile } from "./session";
import { SESSION_COOKIE } from "./session";
import { allowsManyDevices } from "./admin-browsers-rules";
import { listAdminBrowsers } from "./admin-browsers";
import { listActivePhones } from "@/lib/app-api/devices";

/**
 * Settings, "Devices signed in" (admins only): their browsers and phones, with
 * times already written out in words (Indian time), so the screen shows them
 * as they are.
 */
export type DeviceLine = { kind: "browser" | "phone"; id: string; name: string; detail: string; current: boolean };
export type MyDevices = { lines: DeviceLine[]; browsersReady: boolean };

const fmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function when(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? fmt.format(t) : null;
}

function detail(signedIn: string | null, seen: string | null): string {
  const s = when(seen);
  const i = when(signedIn);
  if (s) return `Last seen ${s}`;
  if (i) return `Signed in ${i}`;
  return "Signed in";
}

export async function loadMyDevices(profile: Pick<Profile, "id" | "role">): Promise<MyDevices | null> {
  if (!allowsManyDevices(profile.role)) return null;
  const mine = (await cookies()).get(SESSION_COOKIE)?.value ?? null;
  const [b, p] = await Promise.all([listAdminBrowsers(profile.id, mine), listActivePhones(profile.id, profile.role).catch(() => ({ ready: false, phones: [] }))]);
  const lines: DeviceLine[] = [
    ...b.browsers.map((x) => ({ kind: "browser" as const, id: x.id, name: x.label, detail: x.current ? "This browser" : detail(x.signedInAt || null, x.lastSeenAt), current: x.current })),
    ...p.phones.map((x) => ({ kind: "phone" as const, id: x.id, name: `${x.name} (${x.platform === "ios" ? "iPhone" : "Android"} app)`, detail: detail(x.signedInAt, x.lastSeenAt), current: false })),
  ];
  return { lines, browsersReady: b.ready };
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { saveWebNotices, stopWebNotices } from "@/app/(dashboard)/settings/web-notice-actions";
import { quietButton } from "@/components/ds/parts";
import { useDevice, type Device } from "@/lib/device";
import { HomeSteps } from "./add-to-home";

/** This browser was switched on, with which key. Only a reminder to look again after a new sign-in. */
const MARK = "vibha:web-notices";
const DONE = "vibha:web-notices-kept";

const can = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const bytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const same = (a: ArrayBuffer | null, b: Uint8Array) => Boolean(a) && new Uint8Array(a as ArrayBuffer).join() === b.join();

function store(area: "localStorage" | "sessionStorage", key: string, value?: string | null): string | null {
  try {
    if (value === null) window[area].removeItem(key);
    else if (value !== undefined) window[area].setItem(key, value);
    return window[area].getItem(key);
  } catch {
    return null;
  }
}

/** This browser's own address for notices, made when needed, kept on the server for this sign-in. */
async function keep(serverKey: string): Promise<boolean> {
  await navigator.serviceWorker.register("/sw.js");
  const reg = await navigator.serviceWorker.ready;
  const raw = bytes(serverKey);
  let sub = await reg.pushManager.getSubscription();
  // Made for an older key of ours: it would be refused.
  if (sub && !same(sub.options.applicationServerKey, raw)) {
    await sub.unsubscribe();
    sub = null;
  }
  sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
  const j = sub.toJSON();
  if (!j.endpoint || !j.keys?.p256dh || !j.keys.auth) return false;
  const plain = (s: string) => s.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return saveWebNotices({ endpoint: j.endpoint, p256dh: plain(j.keys.p256dh), auth: plain(j.keys.auth) });
}

/** A new sign-in on a browser that had notices on keeps them. Draws nothing, asks nothing, once a visit. */
export function WebNoticesKeep(): null {
  React.useEffect(() => {
    const serverKey = store("localStorage", MARK);
    if (!serverKey || store("sessionStorage", DONE) || !can() || Notification.permission !== "granted") return;
    const id = window.setTimeout(() => {
      keep(serverKey).then((ok) => ok && store("sessionStorage", DONE, "1")).catch(() => undefined);
    }, 4000);
    return () => window.clearTimeout(id);
  }, []);
  return null;
}

type State = "looking" | "on" | "off" | "refused" | "none";

/** How to undo a "no", for this phone. */
export function noticesOffWords(d: Device | null): string {
  if (d?.kind === "iphone") return "They are off for VIBHA. Open the iPhone's Settings, Notifications, VIBHA, and allow them.";
  if (d?.kind === "android") return "They are off for VIBHA. Press the small icon at the left of the web address, open Permissions, allow Notifications, then reload this page.";
  return "They are off for VIBHA. Press the small icon beside the web address, allow Notifications, then reload this page.";
}

/** Settings, Permissions: notices on this phone. The browser asks only after the tap on Turn on. */
export function WebNotices({ serverKey }: { serverKey: string }) {
  const router = useRouter();
  const device = useDevice();
  const [state, setState] = React.useState<State>("looking");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  React.useEffect(() => {
    let live = true;
    void (async (): Promise<State> => {
      if (!can()) return "none";
      if (Notification.permission === "denied") return "refused";
      const sub = await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
      return sub && Notification.permission === "granted" && store("localStorage", MARK) ? "on" : "off";
    })()
      .catch((): State => "off")
      .then((s) => live && setState(s));
    return () => {
      live = false;
    };
  }, []);

  const turnOn = async () => {
    setBusy(true);
    setError(null);
    try {
      // First, straight from the tap: iPhone asks only then.
      const answer = await Notification.requestPermission();
      if (answer !== "granted") return setState(answer === "denied" ? "refused" : "off");
      if (!(await keep(serverKey))) throw new Error("not kept");
      store("localStorage", MARK, serverKey);
      setState("on");
      router.refresh();
    } catch {
      setError("That did not work. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  };
  const turnOff = async () => {
    setBusy(true);
    setError(null);
    try {
      const sub = await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
      if (sub) {
        await stopWebNotices(sub.endpoint);
        await sub.unsubscribe();
      }
      store("localStorage", MARK, null);
      setState("off");
      router.refresh();
    } catch {
      setError("That did not work. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  };

  // An iPhone shows notices only for a site on its Home Screen.
  const needsHome = device?.kind === "iphone" && !device.installed;
  const line = needsHome
    ? "On an iPhone they come once VIBHA is on your Home Screen:"
    : state === "none"
      ? "This browser cannot show them. Here they wait under the bell."
      : state === "refused"
        ? noticesOffWords(device)
        : state === "on"
          ? "OPD changes, answers and reminders come to this device."
          : "OPD changes, answers and reminders on this device, also when VIBHA is closed.";
  return (
    <li className="flex min-h-16 min-w-0 items-center gap-3 py-3">
      <Bell className="size-5 shrink-0 self-start" aria-hidden />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="type-body font-semibold">Notices</span>
        <span className="type-small text-muted-foreground">{line}</span>
        {needsHome ? (
          <span className="mt-2 block">
            <HomeSteps phone="iphone" />
          </span>
        ) : null}
        {error ? (
          <span role="alert" className="type-small text-destructive">
            {error}
          </span>
        ) : null}
      </span>
      {needsHome || !(state === "on" || state === "off") ? null : (
        <button type="button" className={quietButton} disabled={busy} onClick={() => void (state === "on" ? turnOff() : turnOn())} aria-label={state === "on" ? "Turn off notices" : "Turn on notices"}>
          {busy ? "Wait" : state === "on" ? "Turn off" : "Turn on"}
        </button>
      )}
    </li>
  );
}

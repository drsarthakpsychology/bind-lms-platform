"use client";

import * as React from "react";
import { Bell, Camera, Mic } from "lucide-react";
import { quietButton } from "@/components/ds/parts";
import { askWeb, useWebPermission, type WebPermission } from "./use-permission";
import { useDevice } from "@/lib/device";
import { TurnOn } from "./turn-on";
import { WebNotices } from "./web-notices";

const ROWS: { kind: WebPermission; icon: typeof Camera; name: string; use: string }[] = [
  { kind: "camera", icon: Camera, name: "Camera", use: "To scan the attendance code, and take your profile photo and photos of your written answers." },
  { kind: "microphone", icon: Mic, name: "Microphone", use: "To speak to a practice patient. You can always type." },
];

/** Settings: what this browser lets VIBHA use, each on or off. */
export function PermissionList({ webKey = null }: { /** Notices in this browser can be sent (server key). */ webKey?: string | null }) {
  const android = useDevice()?.kind === "android";
  return (
    <ul className="flex min-w-0 list-none flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
      {ROWS.map((r) => (
        <PermissionRow key={r.kind} {...r} />
      ))}
      {webKey ? <WebNotices serverKey={webKey} /> : <li className="flex min-h-16 min-w-0 items-center gap-3 py-3">
        <Bell className="size-5 shrink-0" aria-hidden />
        <span className="flex min-w-0 flex-col">
          <span className="type-body font-semibold">Notices</span>
          <span className="type-small text-muted-foreground">Here they wait under the bell.{android ? " The Android app can also show them on your lock screen." : ""}</span>
        </span>
      </li>}
    </ul>
  );
}

function PermissionRow({ kind, icon: Icon, name, use }: (typeof ROWS)[number]) {
  const [state, setState] = useWebPermission(kind);
  const word = { on: "On", off: "Off", ask: "Not asked yet", none: "Not on this device", unknown: "" }[state];
  const allow = async () => {
    const r = await askWeb(kind);
    if (typeof r === "string") return setState(r);
    r.getTracks().forEach((t) => t.stop());
    setState("on");
  };
  return (
    <li className="flex min-h-16 min-w-0 items-center gap-3 py-3">
      <Icon className="size-5 shrink-0" aria-hidden />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="type-body font-semibold">{name}</span>
        <span className="type-small text-muted-foreground">{state === "off" ? <TurnOn kind={kind} /> : use}</span>
      </span>
      {state === "ask" || state === "unknown" ? (
        <button type="button" className={quietButton} onClick={() => void allow()} aria-label={`Allow ${name.toLowerCase()}`}>
          Allow
        </button>
      ) : (
        <span className="shrink-0 type-small font-semibold" role="status">
          {word}
        </span>
      )}
    </li>
  );
}

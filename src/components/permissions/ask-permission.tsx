"use client";

import * as React from "react";
import { Camera, Loader2, Mic } from "lucide-react";
import { primaryButton } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import { askWeb, useWebPermission, type WebPermission } from "./use-permission";

const NAME: Record<WebPermission, string> = { camera: "camera", microphone: "microphone" };

/** Where a browser keeps the switch, in words that fit all of them. */
export const TURN_ON: Record<WebPermission, string> = {
  camera: "Press the small icon beside the web address, allow Camera, then reload this page.",
  microphone: "Press the small icon beside the web address, allow Microphone, then reload this page.",
};

/**
 * Before the browser's own question: one line on why, and what still works
 * without it. When it is off, how to turn it on.
 */
export function AskPermission({ kind, why, instead, onStream, onAllowed }: { kind: WebPermission; why: string; /** What to do without it. */ instead: string; /** Gets the live stream (the caller stops it). */ onStream?: (s: MediaStream) => void; /** Only the permission was needed: the stream is closed at once. */ onAllowed?: () => void }) {
  const [state, setState] = useWebPermission(kind);
  const [busy, setBusy] = React.useState(false);
  const gone = React.useRef(false);
  React.useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
    };
  }, []);
  const Icon = kind === "camera" ? Camera : Mic;
  const ask = async () => {
    setBusy(true);
    const r = await askWeb(kind);
    if (typeof r === "string") {
      if (!gone.current) {
        setBusy(false);
        setState(r);
      }
      return;
    }
    // Left while the question was open: nothing stays switched on.
    if (gone.current || !onStream) r.getTracks().forEach((t) => t.stop());
    if (gone.current) return;
    setBusy(false);
    setState("on");
    onStream?.(r);
    onAllowed?.();
  };
  const off = state === "off" || state === "none";
  return (
    <div className="flex min-w-0 flex-col gap-4" data-testid={`ask-${kind}`}>
      <div className="flex min-w-0 items-start gap-3">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--ds-tint)]">
          <Icon className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col gap-1" aria-live="polite">
          <p className="type-body font-semibold">{state === "none" ? `No ${NAME[kind]} found` : off ? `The ${NAME[kind]} is off for VIBHA` : `Allow the ${NAME[kind]}`}</p>
          <p className="type-small text-muted-foreground">{state === "off" ? TURN_ON[kind] : state === "none" ? instead : why}</p>
          {state === "none" ? null : <p className="type-small text-muted-foreground">{off ? instead : `If you say no: ${instead.charAt(0).toLowerCase()}${instead.slice(1)}`}</p>}
        </div>
      </div>
      {off ? null : (
        <button type="button" className={cn(primaryButton, "w-full")} onClick={() => void ask()} disabled={busy}>
          {busy ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Icon aria-hidden />} {state === "on" ? `Open the ${NAME[kind]}` : "Continue"}
        </button>
      )}
    </div>
  );
}

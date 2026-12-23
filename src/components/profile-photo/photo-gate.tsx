"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, LogOut, MessageCircle, QrCode, ShieldCheck } from "lucide-react";
import { FirstSteps } from "@/components/first-steps/first-steps";
import { quietButton, textButton } from "@/components/ds/parts";
import { logout } from "@/lib/auth/actions";
import { useBodyScrollLock } from "@/lib/hooks/use-visual-viewport";
import { freePage, STEP_COOKIE } from "@/lib/profile-photo/rules";
import { cn } from "@/lib/utils";
import { PhotoEditor } from "./photo-editor";
import { photoAct } from "./save";

/** The photo step: shown in place of the page until the student's photo is in. Sign out, help and marking attendance always work. */
export function PhotoGate({ userId, why, whatsappHref, opd = true }: { /** False: this student has no OPD, so only two steps. */ opd?: boolean;  userId: string; why: "first" | "clearer"; whatsappHref: string }) {
  const router = useRouter();
  useBodyScrollLock(true);
  const [failed, setFailed] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [going, start] = React.useTransition();
  const box = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    box.current?.focus({ preventScroll: true });
    document.cookie = `${STEP_COOKIE}=1; path=/; SameSite=Lax`;
    return () => {
      document.cookie = `${STEP_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
    };
  }, []);
  // The step covers the page, so Tab stays inside it.
  const keepTabInside = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const stops = [...e.currentTarget.querySelectorAll<HTMLElement>("button, a[href], input:not(.hidden), [tabindex='0']")].filter((el) => !el.hasAttribute("disabled"));
    const edge = e.shiftKey ? stops[0] : stops[stops.length - 1];
    if (!edge || (document.activeElement !== edge && document.activeElement !== box.current)) return;
    if (document.activeElement === box.current && !e.shiftKey) return;
    e.preventDefault();
    (e.shiftKey ? stops[stops.length - 1] : stops[0]).focus();
  };
  const later = () =>
    start(async () => {
      const e = await photoAct(userId, "later");
      if (e) return setMsg(e);
      router.refresh();
    });
  return (
    <div className="fixed inset-0 z-[100] flex items-stretch justify-center bg-background md:items-center md:bg-foreground/50 md:p-6" role="dialog" aria-modal="true" aria-labelledby="photo-title" data-testid="photo-gate" onKeyDown={keepTabInside}>
      <div ref={box} tabIndex={-1} className="flex max-h-[100dvh] w-full min-w-0 flex-col gap-6 overflow-y-auto bg-background px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] outline-hidden md:max-h-[92vh] md:max-w-md md:rounded-[var(--ds-radius)] md:border-[1.5px] md:border-[var(--ds-card-line)] md:px-8 md:pt-8">
        {why === "first" ? <FirstSteps now={2} opd={opd} /> : null}
        <header className="flex min-w-0 flex-col gap-2">
          <h1 id="photo-title" className="type-h1">
            {done ? "Looking good" : why === "clearer" ? "We need a clearer photo" : "Add your photo"}
          </h1>
          <p className="type-body text-muted-foreground" aria-live="polite">
            {done ? "Opening VIBHA…" : why === "clearer" ? "Your last photo was hard to make out. Please add a new one." : "So your teachers and your OPD team know who you are. You only do this once."}
          </p>
        </header>
        {done ? null : (
          <PhotoEditor
            userId={userId}
            onFailed={() => setFailed(true)}
            onSaved={() => {
              setDone(true);
              router.refresh();
            }}
          />
        )}
        {failed && !done ? (
          <div className="flex flex-col gap-2 border-t border-[var(--ds-hairline)] pt-4">
            <p className="type-small text-muted-foreground">Still not working? Carry on now and add it tomorrow.</p>
            <button type="button" className={cn(quietButton, "w-full")} onClick={later} disabled={going}>
              {going ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null} Carry on for today
            </button>
            {msg ? (
              <p role="alert" className="type-small font-semibold text-destructive">
                {msg}
              </p>
            ) : null}
          </div>
        ) : null}
        <footer className="mt-auto flex min-w-0 flex-col gap-1 border-t border-[var(--ds-hairline)] pt-3">
          <p className="flex items-start gap-1.5 type-small text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> Only your teachers and your OPD team can see it.
          </p>
          <div className="flex min-w-0 flex-wrap items-center gap-x-5">
            {/* Plain links: these open as fresh pages, outside this step. */}
            <a className={textButton} href="/attendance/scan">
              <QrCode aria-hidden /> Mark attendance
            </a>
            <a className={textButton} href={whatsappHref} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden /> Get help
            </a>
            <form action={logout}>
              <button type="submit" className={textButton}>
                <LogOut aria-hidden /> Sign out
              </button>
            </form>
          </div>
        </footer>
      </div>
    </div>
  );
}

/** On a page that stays open without a photo (attendance, an exam, an upload): the next page is opened fresh, so the server asks there. */
export function PhotoAfterThis() {
  const path = usePathname();
  const [first] = React.useState(path);
  React.useEffect(() => {
    if (path !== first && !freePage(path)) window.location.assign(`${path}${window.location.search}`);
  }, [path, first]);
  return null;
}

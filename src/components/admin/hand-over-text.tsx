"use client";

import * as React from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { primaryButton, quietButton } from "@/components/ds/parts";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Given = { title: string; text: string };

/**
 * A login link (or any text) that was just made on the server, to pass on.
 * On a computer it is copied at once. A phone may refuse to copy after a wait
 * (iPhone always does), so there it is shown with its own Copy and Share
 * buttons and stays until it is closed.
 *
 *   const { give, sheet } = useHandOver();
 *   await give({ title: "Login details for Asha", text }, "Copied. Paste it into WhatsApp.");
 *   return <>{sheet}</>;
 */
export function useHandOver(): { give: (g: Given, copied: string) => Promise<boolean>; sheet: React.ReactNode } {
  const [given, setGiven] = React.useState<Given | null>(null);
  const give = React.useCallback(async (g: Given, copied: string) => {
    const touch = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    if (!touch) {
      try {
        await navigator.clipboard.writeText(g.text);
        toast.success(copied);
        return true;
      } catch {
        /* Shown below instead. */
      }
    }
    setGiven(g);
    return false;
  }, []);
  return { give, sheet: given ? <HandOver given={given} onClose={() => setGiven(null)} /> : null };
}

function HandOver({ given, onClose }: { given: Given; onClose: () => void }) {
  const [state, setState] = React.useState<"idle" | "copied" | "no">("idle");
  const box = React.useRef<HTMLTextAreaElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(given.text);
      setState("copied");
    } catch {
      box.current?.focus();
      box.current?.select();
      setState("no");
    }
  };
  const share = async () => {
    if (typeof navigator.share === "function") await navigator.share({ text: given.text }).catch(() => undefined);
    else window.open(`https://wa.me/?text=${encodeURIComponent(given.text)}`, "_blank", "noopener,noreferrer");
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="gap-3 sm:max-w-md">
        <DialogTitle className="pr-10 type-h3 [overflow-wrap:anywhere]">{given.title}</DialogTitle>
        <DialogDescription>The link works once, for 3 days.</DialogDescription>
        <textarea ref={box} readOnly aria-label="Text to send" value={given.text} rows={6} className="w-full min-w-0 rounded-[var(--ds-radius,10px)] border-[1.5px] border-[var(--ds-card-line,var(--border))] bg-card px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        <div className="flex min-w-0 gap-2">
          <button type="button" className={cn(primaryButton, "flex-1")} onClick={() => void copy()}>
            {state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />} {state === "copied" ? "Copied" : "Copy"}
          </button>
          <button type="button" className={cn(quietButton, "flex-1")} onClick={() => void share()}>
            <Share2 aria-hidden /> Share
          </button>
        </div>
        <p role="status" className={cn("type-small text-muted-foreground", state !== "no" && "sr-only")}>
          {state === "no" ? "Your phone did not copy it. The text is marked: hold it and press Copy." : state === "copied" ? "Copied" : ""}
        </p>
      </DialogContent>
    </Dialog>
  );
}

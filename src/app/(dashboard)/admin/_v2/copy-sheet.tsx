"use client";

import * as React from "react";
import { Check, Copy, Share2 } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { btn, control } from "./kit";

/** Copies when the browser allows it. iPhone refuses a copy that comes after waiting for the server: then false, and the caller opens CopySheet. */
export const tryCopy = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};

/** Text that was just made, with its own Copy and Share buttons. It stays until he closes it. */
export function CopySheet({ text, title, onClose }: { text: string | null; title: string; onClose: () => void }) {
  const [said, setSaid] = React.useState<"copied" | "hold" | null>(null);
  const close = () => {
    setSaid(null);
    onClose();
  };
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  return (
    <Dialog open={text !== null} onOpenChange={(o) => !o && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Ready. Copy it or share it, then paste it into WhatsApp.</DialogDescription>
        </DialogHeader>
        <textarea readOnly value={text ?? ""} rows={5} aria-label={title} onFocus={(e) => e.currentTarget.select()} className={cn(control, "h-auto w-full py-2 text-base lg:h-auto")} />
        <p role="status" className="min-h-5 type-small font-semibold">
          {said === "copied" ? "Copied." : said === "hold" ? "This browser did not copy it. Press and hold the text, then Copy." : ""}
        </p>
        <DialogFooter>
          {canShare ? (
            <button type="button" className={btn.quiet} onClick={() => void navigator.share({ text: text ?? "" }).catch(() => undefined)}>
              <Share2 aria-hidden /> Share
            </button>
          ) : null}
          <button type="button" className={btn.primary} onClick={async () => setSaid((await tryCopy(text ?? "")) ? "copied" : "hold")}>
            {said === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />} Copy
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

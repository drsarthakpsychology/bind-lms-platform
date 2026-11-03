"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Maximize2, Minimize2, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The credential window — a real, resizable-feeling panel (not a basic modal).
 * Centered by default, maximised to the full screen with a restore control.
 * Escape restores first, then closes. Body scrolls so nothing is clipped.
 */
export function CredentialWindow({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const [maximized, setMaximized] = React.useState(false);
  const panelRef = React.useRef<HTMLDivElement>(null);

  // Escape: restore if maximised, otherwise close.
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setMaximized((m) => {
        if (m) return false;
        onClose();
        return m;
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Lock body scroll + move focus to the panel while open.
  React.useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={cn(
          "absolute flex flex-col overflow-hidden bg-background outline-none",
          maximized
            ? "inset-0"
            : "inset-x-2 bottom-2 top-2 rounded-2xl border-2 border-foreground hard-shadow-lg sm:inset-x-auto sm:left-1/2 sm:top-1/2 sm:h-auto sm:max-h-[92vh] sm:w-[min(42rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2",
        )}
      >
        {/* title bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-foreground bg-brand px-4 py-2.5 text-brand-foreground">
          <span className="truncate text-small font-bold">{title}</span>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setMaximized((m) => !m)}
              aria-label={maximized ? "Restore" : "Maximise"}
              className="grid size-8 place-items-center rounded-lg border-2 border-foreground bg-card text-foreground transition hover:-translate-y-px hover:hard-shadow-sm active:translate-y-px active:shadow-none"
            >
              {maximized ? <Minimize2 className="size-4" aria-hidden /> : <Maximize2 className="size-4" aria-hidden />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid size-8 place-items-center rounded-lg border-2 border-foreground bg-card text-foreground transition hover:-translate-y-px hover:hard-shadow-sm active:translate-y-px active:shadow-none"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>

        {/* scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="space-y-4 p-4 sm:p-6">{children}</div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

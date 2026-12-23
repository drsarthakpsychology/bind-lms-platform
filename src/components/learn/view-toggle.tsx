"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { segmentGroup, segmentItem } from "@/components/design-system/segment";

/**
 * Student / Clinician reading mode, now only on the old medicine library (admin). The notes have one text for everyone (docs/STUDY_WRITING.md).
 * Student = plain words. Clinician = the clinical, medical framing.
 * Remembered on this device.
 */
export type ExplainView = "student" | "clinician";
const KEY = "vibha-explain-view";
const listeners = new Set<() => void>();

function read(): ExplainView {
  try {
    return window.localStorage.getItem(KEY) === "clinician" ? "clinician" : "student";
  } catch {
    return "student";
  }
}

export function setExplainView(v: ExplainView) {
  try {
    window.localStorage.setItem(KEY, v);
  } catch {
    /* private mode */
  }
  listeners.forEach((l) => l());
}

export function useExplainView(): ExplainView {
  return React.useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "student",
  );
}

export function ViewToggle({ className }: { className?: string }) {
  const view = useExplainView();
  return (
    <div role="radiogroup" aria-label="Explanation style" className={cn(segmentGroup, className)}>
      {(["student", "clinician"] as const).map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={view === v}
          onClick={() => setExplainView(v)}
          className={segmentItem(view === v, "flex-1")}
        >
          {v === "student" ? "Student" : "Clinician"}
        </button>
      ))}
    </div>
  );
}

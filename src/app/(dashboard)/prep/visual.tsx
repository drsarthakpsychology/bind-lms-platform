"use client";

import * as React from "react";
import { isRenderableVisual } from "@/lib/prep/visual";
import type { WidgetData } from "@/lib/study/types";

/**
 * The Study widgets load only when a diagram is shown, so the question runner
 * stays small. The 3D scenes inside them load lazily again, on their own.
 */
const Widget = React.lazy(() => import("@/components/study/widgets").then((m) => ({ default: m.Widget })));

/** A diagram that fails to draw is left out; the rest of the page carries on. */
class SkipOnError extends React.Component<{ children: React.ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {}
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

const SamePicture = React.lazy(() => import("@/components/study/widgets").then((m) => ({ default: m.SamePicture })));

/** The pictures already shown in full in this visit, and where each was shown first. Filled only in the browser. */
const SHOWN = new Map<string, string>();
const signature = (v: { kind: string; data: unknown }) => {
  const d = v.data as { id?: unknown; quiz?: unknown };
  return v.kind === "figure" ? `figure ${String(d.id)} ${d.quiz ? "quiz" : ""}` : `${v.kind} ${JSON.stringify(v.data)}`;
};
/** What to call it on the closed line: its title, or the first sentence of its caption. */
function nameOf(v: { data: unknown; caption?: string }): string | undefined {
  const d = v.data as { title?: unknown; caption?: unknown };
  if (typeof d.title === "string") return d.title;
  const words = (v.caption ?? (typeof d.caption === "string" ? d.caption : "")).split(/[.:]\s/)[0];
  return words ? (words.length > 70 ? `${words.slice(0, 67).trimEnd()}...` : words) : undefined;
}
/** Tests only. */
export function forgetShownPictures() {
  SHOWN.clear();
}

/**
 * One diagram from an explanation or a model answer, with its caption.
 * Unknown or broken ones render nothing. The same picture under another
 * question (`owner`) is one closed line, so nobody scrolls past it again.
 */
export function PrepVisualView({ visual, owner = "" }: { visual: unknown; owner?: string }) {
  const ok = isRenderableVisual(visual);
  const sig = ok ? signature(visual) : "";
  const [again] = React.useState(() => ok && SHOWN.has(sig) && SHOWN.get(sig) !== owner);
  React.useEffect(() => {
    if (sig && !SHOWN.has(sig)) SHOWN.set(sig, owner);
  }, [sig, owner]);
  if (!ok) return null;
  if (again)
    return (
      <SkipOnError>
        <React.Suspense fallback={<div className="h-12" aria-hidden />}>
          <SamePicture d={{ title: nameOf(visual), pic: { kind: visual.kind, data: visual.data } }}>
            {visual.caption ? <p className="mt-2 px-1 text-sm text-muted-foreground [overflow-wrap:anywhere]">{visual.caption}</p> : null}
          </SamePicture>
        </React.Suspense>
      </SkipOnError>
    );
  return (
    <SkipOnError>
      <figure className="min-w-0 space-y-2 text-foreground" data-visual={visual.kind}>
        <React.Suspense fallback={<div className="h-40 rounded-md border-2 border-dashed border-foreground/30 bg-card" aria-hidden />}>
          <Widget kind={visual.kind} data={visual.data as WidgetData} />
        </React.Suspense>
        {visual.caption ? <figcaption className="text-sm text-muted-foreground [overflow-wrap:anywhere]">{visual.caption}</figcaption> : null}
      </figure>
    </SkipOnError>
  );
}

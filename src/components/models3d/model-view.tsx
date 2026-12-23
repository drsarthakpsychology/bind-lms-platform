"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useReducedMotion, useThemeColors, useWebGL } from "@/components/study/scenes/kit";
import type { ModelKind, ModelStates } from "./core";
import { useLive } from "./live";

/** three.js and the models live in this lazy chunk. */
const ModelCanvas = React.lazy(() => import("./model-canvas")) as unknown as <K extends ModelKind>(p: import("./model-canvas").ModelCanvasProps<K>) => React.ReactNode;

/**
 * A 3D model in its frame. The flat drawing (`flat`) shows until the model has
 * drawn its first picture, and for good when the device cannot draw 3D. With
 * less motion asked for, the model never moves by itself: only the student's
 * own finger turns it. Only the model nearest the middle of the
 * screen is live; the others keep their last picture.
 */
export function ModelView<K extends ModelKind>({ kind, state, flat, label, onPick, className, children, off = false, fill = false }: {
  kind: K;
  state: ModelStates[K];
  flat: React.ReactNode;
  /** What the model shows, in words, for screen readers. */
  label: string;
  onPick?: (id: string | null) => void;
  /** Height and extra classes of the frame. */
  className?: string;
  /** Controls that only make sense in 3D (named views). */
  children?: React.ReactNode;
  /** Fill the box it stands in, without a frame of its own. */
  fill?: boolean;
  /** The student switched to the drawing. */
  off?: boolean;
}) {
  const box = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const gl = useWebGL();
  const [failed, setFailed] = React.useState(false);
  const can = gl && !failed && !off;
  const live = useLive(box, can);
  const colors = useThemeColors(box);
  const [ready, setReady] = React.useState(false);
  const [picture, setPicture] = React.useState<string | null>(null);
  const [turned, setTurned] = React.useState(false);
  const home = React.useRef<(() => void) | null>(null);
  if (!live && ready) setReady(false);
  if (!can) return <div ref={box} data-model={kind} data-model-state="flat" className={fill ? "h-full w-full" : undefined}>{flat}</div>;
  return (
    <div data-model={kind} data-model-state={ready ? "live" : picture ? "picture" : "loading"} className={fill ? "h-full w-full" : undefined}>
      <div ref={box} className={cn("relative isolate overflow-hidden bg-card bg-[radial-gradient(circle_at_50%_42%,color-mix(in_srgb,var(--brand)_9%,transparent),transparent_68%)]", fill ? "h-full w-full" : "rounded-xl border border-foreground/15", !fill && (className ?? "h-[19rem] sm:h-[25rem]"))}>
        {live ? (
          <div className={cn("absolute inset-0 transition-opacity duration-slow", ready ? "opacity-100" : "opacity-0")}>
            <React.Suspense fallback={null}>
              <ModelCanvas kind={kind} state={state} colors={colors} still={reduce} label={label} onPick={onPick} onReady={() => { setReady(true); setTurned(false); }} onFail={() => setFailed(true)} onTurn={() => setTurned(true)} onLeave={setPicture} homeRef={home} />
            </React.Suspense>
          </div>
        ) : null}
        {!ready ? (
          picture ? (
            // eslint-disable-next-line @next/next/no-img-element -- a picture of the model made in this browser a moment ago
            <img src={picture} alt={label} className="absolute inset-0 h-full w-full object-contain" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center p-2 [&>*]:max-h-full [&_svg]:max-h-full">{flat}</div>
          )
        ) : null}
        {ready && turned ? (
          <button type="button" className="absolute bottom-2 right-2 inline-flex min-h-11 items-center gap-1.5 rounded-md border-2 border-foreground bg-card px-3 text-sm font-semibold" onClick={() => { home.current?.(); setTurned(false); }}>
            <RotateCcw className="size-4" aria-hidden /> Turn back
          </button>
        ) : null}
      </div>
      {children}
    </div>
  );
}

/** Named views of a model, as one row of buttons. */
export function ViewRow<T extends string>({ views, value, onChange }: { views: { id: T; name: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="mt-2 flex rounded-lg border-2 border-foreground/25 bg-card p-0.5" role="group" aria-label="Look from">
      {views.map((v) => (
        <button key={v.id} type="button" aria-pressed={value === v.id} onClick={() => onChange(v.id)} className={cn("min-h-11 min-w-0 flex-1 rounded-md px-1.5 text-sm font-semibold leading-tight", value === v.id ? "bg-foreground text-background" : "text-foreground")}>
          {v.name}
        </button>
      ))}
    </div>
  );
}

"use client";

/** Parts shared by a medicine page and a class page: the danger box, the timeline, lines and folds. */
import * as React from "react";
import { AlertTriangle, ChevronDown, ClipboardCheck, Phone } from "lucide-react";
import type { DangerPart } from "@/lib/meds/page";
import { cn } from "@/lib/utils";

export const bullets = "list-disc space-y-1.5 pl-5 type-body marker:text-muted-foreground";

export function Lines({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn(bullets, className)}>
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

/** An open section: a heading and its content, a hairline above it. */
export function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} data-section={id} aria-labelledby={`${id}-h`} className="flex min-w-0 scroll-mt-24 flex-col gap-3 border-t border-[var(--ds-hairline)] pt-6 [overflow-wrap:anywhere]">
      <h2 id={`${id}-h`} className="type-h2">
        {title}
      </h2>
      {children}
    </section>
  );
}

const ICON = { now: AlertTriangle, sameDay: Phone, slow: ClipboardCheck };

/** Danger signs by how fast to act. Only "go to hospital now" is red, so it can never be mistaken for the rest. */
export function DangerSigns({ id, title, parts }: { id: string; title: string; parts: DangerPart[] }) {
  return (
    <section id={id} data-section={id} aria-label={title} className="flex min-w-0 scroll-mt-24 flex-col gap-4 [overflow-wrap:anywhere]">
      {parts.map((p) => {
        const Icon = ICON[p.key];
        const now = p.key === "now";
        return (
          <div key={p.key} data-danger={p.key} className={cn("flex min-w-0 flex-col gap-3 rounded-[var(--ds-radius)] p-4 sm:p-6", now ? "bg-status-alert-bg text-status-alert-fg" : p.key === "sameDay" ? "border-[1.5px] border-foreground" : "bg-[var(--ds-tint)]")}>
            <h2 className={cn("flex min-w-0 items-start gap-2.5", now ? "type-h2" : "type-h3")}>
              <Icon className="mt-1 size-5 shrink-0" aria-hidden /> <span className="min-w-0">{p.title}</span>
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 type-body">
              {p.points.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

/** Side effects first, then benefit: a short line of steps. */
export function Timeline({ steps }: { steps: { when: string; what: string }[] }) {
  return (
    <ol className="flex min-w-0 flex-col">
      {steps.map((s, i) => (
        <li key={s.when} className="relative grid min-w-0 grid-cols-[1.25rem_minmax(0,1fr)] gap-3 pb-5 last:pb-0">
          {i < steps.length - 1 ? <span aria-hidden className="absolute top-4 bottom-0 left-[0.5625rem] w-0.5 bg-[var(--ds-hairline)]" /> : null}
          <span aria-hidden className="mt-1.5 ml-1 size-3 rounded-full bg-[var(--link)]" />
          <span className="flex min-w-0 flex-col">
            <span className="type-body font-semibold">{s.when}</span>
            <span className="type-body text-muted-foreground">{s.what}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** A folded section: its name and one line show; the rest opens on a tap. */
export function MedFold({ id, title, brief, children }: { id: string; title: string; brief: string; children: React.ReactNode }) {
  return (
    <section id={id} data-section={id} aria-labelledby={`${id}-h`} className="min-w-0 scroll-mt-24 border-b border-[var(--ds-hairline)] [overflow-wrap:anywhere]">
      <details className="group/mf">
        <summary className="-mx-2 flex min-h-16 cursor-pointer list-none items-center gap-4 rounded-lg px-2 py-3 outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 id={`${id}-h`} className="type-h3">
              {title}
            </h2>
            {brief ? <span className="type-small text-muted-foreground group-open/mf:hidden">{brief}</span> : null}
          </span>
          <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform duration-[var(--ds-state)] group-open/mf:rotate-180" />
        </summary>
        <div className="ds-fold-body flex min-w-0 flex-col gap-4 pt-1 pb-6">{children}</div>
      </details>
    </section>
  );
}

function openAt(hash: string) {
  let id = hash.replace(/^#/, "");
  try {
    id = decodeURIComponent(id);
  } catch {
    /* use it as it is */
  }
  const el = id ? document.getElementById(id) : null;
  const d = el?.querySelector("details");
  if (el && d && !d.open) {
    d.open = true;
    el.scrollIntoView({ block: "start" });
  }
}

/** A link to a folded section (#how-it-works) opens it. */
export function useOpenFromHash() {
  React.useEffect(() => {
    const go = () => openAt(window.location.hash);
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
}

/** A name on the left, the fact on the right (stacked on phones). */
export function Facts({ rows }: { rows: { label: string; text: React.ReactNode }[] }) {
  return (
    <dl className="border-t border-[var(--ds-hairline)]">
      {rows.map((r) => (
        <div key={r.label} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-1 border-b border-[var(--ds-hairline)] py-3 last:border-b-0 sm:grid-cols-[11rem_minmax(0,1fr)]">
          <dt className="type-small font-semibold">{r.label}</dt>
          <dd className="min-w-0 type-body text-muted-foreground">{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

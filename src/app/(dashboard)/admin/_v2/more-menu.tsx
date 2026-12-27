"use client";

import { MoreVertical } from "lucide-react";
import * as React from "react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { btn } from "./kit";

export type MoreItem = { label: string; meta?: string; onSelect: () => unknown; danger?: boolean; disabled?: boolean };

/**
 * The three dots: rare and dangerous actions, out of the way (the app's twin
 * is MoreMenu in apps/mobile/src/admin/kit.tsx). A dangerous one asks first,
 * in the screen that owns it. Falsy items are left out; with nothing left
 * there are no dots at all.
 */
export function MoreMenu({ items, label, disabled }: { items: (MoreItem | false | "" | null | undefined)[]; /** For screen readers: "More for Team Amygdala". */ label: string; disabled?: boolean }) {
  const list = items.filter((x): x is MoreItem => !!x);
  if (!list.length) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={cn(btn.ghost, "w-11 px-0 lg:pointer-fine:w-9")} aria-label={label} disabled={disabled}>
          <MoreVertical aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-w-[calc(100vw-2rem)] min-w-52">
        {list.map((x) => (
          <DropdownMenuItem key={x.label} variant={x.danger ? "destructive" : "default"} disabled={x.disabled} className="min-h-11 lg:pointer-fine:min-h-9" onSelect={() => void x.onSelect()}>
            <span className="flex min-w-0 flex-col">
              <span>{x.label}</span>
              {x.meta ? <span className="type-caption text-muted-foreground">{x.meta}</span> : null}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

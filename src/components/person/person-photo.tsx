"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { photoUrl, usePhotoVersion } from "./photo-index";

/** "Asha Rao" to "AR", "asha@x.org" to "A". */
export function initialsOf(name: string | null | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return letters.map((p) => [...p][0]?.toUpperCase() ?? "").join("") || "?";
}

/**
 * A person's photo in a circle, or their initials when there is none (or it
 * will not load). The name is always written next to it, so it is hidden from
 * screen readers.
 */
export function PersonPhoto({ id, name, className, large = false, onlyPhoto = false }: { id: string | null | undefined; name: string | null | undefined; className?: string; large?: boolean; /** Nothing at all when there is no photo (dense lists). */ onlyPhoto?: boolean }) {
  const version = usePhotoVersion(id);
  const [broken, setBroken] = React.useState<string | null>(null);
  const show = id && version && broken !== version;
  if (onlyPhoto && !show) return null;
  return (
    <span aria-hidden className={cn("inline-grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[var(--ds-card-line,var(--border))] bg-secondary type-caption font-bold text-foreground", className)}>
      {show ? (
        // eslint-disable-next-line @next/next/no-img-element -- private picture behind a sign-in check; the image optimiser must not cache it
        <img src={photoUrl(id, version, !large)} alt="" loading="lazy" decoding="async" className="size-full object-cover" onError={() => setBroken(version)} />
      ) : (
        initialsOf(name)
      )}
    </span>
  );
}

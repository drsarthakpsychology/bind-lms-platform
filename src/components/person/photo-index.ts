"use client";

import * as React from "react";

/**
 * Which people have a photo this viewer may see (person id to version), read
 * once for the tab and shared by every picture on the page. No answer simply
 * means initials.
 */
let photos: Record<string, string> = {};
let asked: Promise<void> | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

function load(): Promise<void> {
  asked ??= fetch("/api/photo", { credentials: "same-origin" })
    .then((r) => (r.ok ? (r.json() as Promise<{ photos?: Record<string, string> }>) : Promise.reject(new Error(String(r.status)))))
    .then((j) => {
      photos = j.photos ?? {};
      tell();
    })
    .catch(() => {
      asked = null;
    });
  return asked;
}

/** A photo was just saved here: show it everywhere at once. */
export function photoSaved(id: string, version: string): void {
  photos = { ...photos, [id]: version };
  tell();
}

export function usePhotoVersion(id: string | null | undefined): string | null {
  React.useEffect(() => {
    if (id) void load();
  }, [id]);
  const get = () => (id ? (photos[id] ?? null) : null);
  return React.useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    get,
    () => null,
  );
}

export const photoUrl = (id: string, version: string, small: boolean) => `/api/photo/${id}?v=${version}${small ? "&s=1" : ""}`;

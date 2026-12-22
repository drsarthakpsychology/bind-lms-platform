"use client";
import * as React from "react";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { useTheme } from "next-themes";
export function At({ path, dark, children }: { path: string; dark: boolean; children: React.ReactNode }) {
  const { setTheme } = useTheme();
  React.useEffect(() => setTheme(dark ? "dark" : "light"), [dark, setTheme]);
  return <PathnameContext.Provider value={path}>{children}</PathnameContext.Provider>;
}

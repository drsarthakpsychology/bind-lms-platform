"use client";
import * as React from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
/** Shows the fixture under the address it stands for (usePathname follows replaceState), so the menus light the right place. */
export function At({ path, dark, children }: { path: string; dark: boolean; children: React.ReactNode }) {
  const { setTheme } = useTheme();
  const at = usePathname();
  React.useEffect(() => setTheme(dark ? "dark" : "light"), [dark, setTheme]);
  React.useEffect(() => {
    if (at !== path) window.history.replaceState(null, "", path);
  }, [at, path]);
  return children;
}

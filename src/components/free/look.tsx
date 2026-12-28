"use client";

import * as React from "react";
import { careHref } from "@/lib/free/care";
import { trial } from "@/lib/front/live";
import old from "./free.module.css";
import site from "./site.module.css";

/**
 * How the free tools look and where their links go, by the place they stand in:
 * today's public pages, Me (Look after yourself), or the new website. The two
 * style sets have the same class names (./look.test.ts), so a tool exists once.
 */
type Look = { s: typeof old; at: (href: string) => string };
const PUBLIC: Look = { s: old, at: (href) => href };
const CARE: Look = { s: old, at: careHref };
const SITE: Look = { s: site, at: (href) => trial(href, true) };
const SITE_TRIAL: Look = { s: site, at: (href) => trial(href, false) };
const Ctx = React.createContext(PUBLIC);

/** For a signed-in student the links stay in Me. */
export function CareLinks({ children }: { children: React.ReactNode }) {
  return <Ctx.Provider value={CARE}>{children}</Ctx.Provider>;
}

export function SiteLook({ live, children }: { live: boolean; children: React.ReactNode }) {
  return <Ctx.Provider value={live ? SITE : SITE_TRIAL}>{children}</Ctx.Provider>;
}

export const useFree = (): Look => React.useContext(Ctx);

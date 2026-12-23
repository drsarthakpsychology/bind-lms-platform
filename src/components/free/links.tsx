"use client";

import * as React from "react";
import { careHref } from "@/lib/free/care";

/**
 * Where links inside the free tools go. On the public pages they stay under
 * /free; for a signed-in student (Me, Look after yourself) they stay in Me.
 */
const InCare = React.createContext(false);

export function CareLinks({ children }: { children: React.ReactNode }) {
  return <InCare.Provider value>{children}</InCare.Provider>;
}

export function useFreeHref(): (href: string) => string {
  const care = React.useContext(InCare);
  return care ? careHref : (href) => href;
}

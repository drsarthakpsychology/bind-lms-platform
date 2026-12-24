"use client";

import * as React from "react";
import { useDevice, type Device } from "@/lib/device";
import type { WebPermission } from "./use-permission";

const NAME: Record<WebPermission, string> = { camera: "Camera", microphone: "Microphone" };

/** Where the switch is, for this phone. A page opened from the Home Screen has no web address to press. */
export function turnOnWords(kind: WebPermission, d: Device | null): string {
  const it = NAME[kind];
  if (d?.inApp) {
    return `This page is open inside another app, which can hold the ${it.toLowerCase()} back. Open it in ${d.kind === "iphone" ? "Safari" : "Chrome"}: press the three dots, then Open in browser.`;
  }
  if (d?.kind === "iphone") {
    return d.installed
      ? `Close VIBHA, open it again and press Allow. Still off? Open the iPhone's Settings, find Safari, then ${it}, and choose Ask or Allow.`
      : `Press the button at the left of the web address, open Website Settings, set ${it} to Allow, then reload this page.`;
  }
  if (d?.kind === "android") {
    return d.installed
      ? `Hold the VIBHA icon on your Home Screen, press App info, then Permissions, and allow ${it}. Then open VIBHA again.`
      : `Press the small icon at the left of the web address, open Permissions, allow ${it}, then reload this page.`;
  }
  return `Press the small icon beside the web address, allow ${it}, then reload this page.`;
}

/** The same words, for this visitor. */
export function TurnOn({ kind }: { kind: WebPermission }) {
  return <>{turnOnWords(kind, useDevice())}</>;
}

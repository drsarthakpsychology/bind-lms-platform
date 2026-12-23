"use client";

import * as React from "react";

export type WebPermission = "camera" | "microphone";
/** "none": this device has no such thing; "unknown": this browser does not say (the question still works). */
export type WebPermState = "unknown" | "ask" | "on" | "off" | "none";

const fromBrowser = (s: PermissionState): WebPermState => (s === "granted" ? "on" : s === "denied" ? "off" : "ask");

/** The browser's current answer, followed live when it changes. Asking for it never shows a pop-up. */
export function useWebPermission(kind: WebPermission): [WebPermState, (s: WebPermState) => void] {
  const [state, setState] = React.useState<WebPermState>("unknown");
  React.useEffect(() => {
    let live = true;
    let status: PermissionStatus | null = null;
    const read = () => live && status && setState(fromBrowser(status.state));
    void (async () => {
      if (!navigator.mediaDevices?.getUserMedia) return void (live && setState("none"));
      try {
        status = await navigator.permissions.query({ name: kind as PermissionName });
        read();
        status.addEventListener("change", read);
      } catch {
        /* This browser does not tell. */
      }
    })();
    return () => {
      live = false;
      status?.removeEventListener("change", read);
    };
  }, [kind]);
  return [state, setState];
}

/** Shows the browser's own question. A stream when allowed, else what happened. */
export async function askWeb(kind: WebPermission): Promise<MediaStream | "off" | "none"> {
  try {
    return await navigator.mediaDevices.getUserMedia(kind === "camera" ? { video: { facingMode: "user" }, audio: false } : { audio: true });
  } catch (e) {
    return (e as Error)?.name === "NotAllowedError" ? "off" : "none";
  }
}

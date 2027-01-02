import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import * as React from "react";
import { AppState, Platform } from "react-native";

import { adminHrefFromPush } from "@/admin/push";
import type { DeviceState, PushData } from "@/api/contract";
import { api, session } from "@/auth";
import { noticeArrived } from "@/lib/live";
import { onRealSignOut } from "@/lib/real-sign-out";
import { hrefFor } from "@/nav/targets";
import { router } from "expo-router";

/**
 * Push notifications (expo-notifications; FCM on Android).
 *  - Permission is asked at a meaningful moment (after the first finished
 *    lecture, or when the student turns notifications on in Settings),
 *    never at first launch.
 *  - The Expo push token is stored on this phone's row with PUT /devices/current.
 *  - Tapping a notification opens the screen it is about.
 */

if (Platform.OS !== "web") {
  try {
    Notifications.setNotificationHandler({
      // Every notice keeps its sound, also while the app is open (26 Dec 2026).
      handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
    });
  } catch {
    /* Push is optional: if the native part is missing, notifications are simply off. */
  }
}

export type PushStatus = "granted" | "denied" | "undetermined" | "unavailable";

/** Why push cannot work on this phone or this build. */
export type PushProblem = "web" | "no_project_id" | "no_firebase" | "denied" | "token_failed";

type BuildPush = { projectId?: boolean; firebase?: boolean };

function projectIdOf(): string | undefined {
  const extra = Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined;
  return extra?.eas?.projectId ?? Constants.easConfig?.projectId ?? undefined;
}

/**
 * What this build has for push (set by app.config.ts). Null when push can work;
 * otherwise the missing piece. Pure apart from the build's settings.
 */
export function pushSetupProblem(os: string = Platform.OS, isDevice: boolean = Device.isDevice, build: BuildPush | undefined = (Constants.expoConfig?.extra as { push?: BuildPush } | undefined)?.push, projectId: string | undefined = projectIdOf()): PushProblem | null {
  if (os === "web" || !isDevice) return "web";
  // Only what the build says for sure; anything else is found out by asking for a token.
  if (!projectId && build?.projectId === false) return "no_project_id";
  // iPhone push needs no Firebase file.
  if (os === "android" && build?.firebase === false) return "no_firebase";
  return null;
}

/** The last thing push said on this phone, for Settings. */
let lastProblem: PushProblem | null = null;
const listeners = new Set<() => void>();
function setProblem(p: PushProblem | null) {
  if (p === lastProblem) return;
  lastProblem = p;
  for (const l of listeners) l();
}

/** Why notifications cannot reach this phone right now (null: they can). */
export function usePushProblem(): PushProblem | null {
  const build = pushSetupProblem();
  const last = React.useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => lastProblem,
    () => lastProblem,
  );
  return build ?? last;
}

/** Tells the server why this phone has no push address (it only logs it). Never throws. */
function report(problem: PushProblem): void {
  setProblem(problem);
  if (problem === "web") return;
  void api.put<DeviceState>("/devices/current", { pushProblem: problem }).catch(() => undefined);
}

export async function pushStatus(): Promise<PushStatus> {
  if (Platform.OS === "web" || !Device.isDevice) return "unavailable";
  try {
    const p = await Notifications.getPermissionsAsync();
    return p.granted ? "granted" : p.canAskAgain ? "undetermined" : "denied";
  } catch {
    return "unavailable";
  }
}

/** Ask (if needed), get the token, and give it to the server. Returns what happened. */
export async function enablePush(): Promise<PushStatus> {
  try {
    return await enablePushInner();
  } catch {
    // Any failure (no Firebase set up on Android: "Default FirebaseApp is not initialized", no project id, a native error) only turns push off.
    report("token_failed");
    return "unavailable";
  }
}

async function enablePushInner(): Promise<PushStatus> {
  const setup = pushSetupProblem();
  if (setup) {
    report(setup);
    return "unavailable";
  }
  if (Platform.OS === "android") {
    // eslint-disable-next-line import/namespace -- re-exported with export *
    await Notifications.setNotificationChannelAsync("default", { name: "Messages and reminders", importance: Notifications.AndroidImportance.DEFAULT, lightColor: "#2a37e8" }).catch(() => undefined);
    // The server names these channels on each push (src/lib/app-api/push.ts); without them Android files the push under "Other".
    // eslint-disable-next-line import/namespace -- re-exported with export *
    await Notifications.setNotificationChannelAsync("messages", { name: "Messages from the school", importance: Notifications.AndroidImportance.DEFAULT, lightColor: "#2a37e8" }).catch(() => undefined);
    // eslint-disable-next-line import/namespace -- re-exported with export *
    await Notifications.setNotificationChannelAsync("achievements", { name: "Badges and certificates", importance: Notifications.AndroidImportance.DEFAULT, lightColor: "#2a37e8" }).catch(() => undefined);
    // eslint-disable-next-line import/namespace -- re-exported with export *
    await Notifications.setNotificationChannelAsync("reminders", { name: "Clinic reminders", importance: Notifications.AndroidImportance.HIGH, lightColor: "#2a37e8" }).catch(() => undefined);
  }
  let p = await Notifications.getPermissionsAsync();
  if (!p.granted && p.canAskAgain) p = await Notifications.requestPermissionsAsync();
  if (!p.granted) {
    if (!p.canAskAgain) report("denied");
    return p.canAskAgain ? "undetermined" : "denied";
  }
  let token: string;
  try {
    const projectId = projectIdOf();
    token = (await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined)).data;
  } catch (e) {
    // Permission is granted but there is no token (Firebase not set up, or Google could not be reached).
    if (__DEV__) console.warn("push token failed:", e instanceof Error ? e.message : e);
    report("token_failed");
    return "unavailable";
  }
  // The server keeps it on this phone's row; a failed save is tried again on the next start.
  await api.put<DeviceState>("/devices/current", { pushToken: token });
  setProblem(null);
  return "granted";
}

/**
 * On each start, when push is on and allowed: hand the server the current token
 * again (tokens can change, and a first save may have failed offline).
 * True when there is nothing left to do in this run of the app: the server has it, or this build can not have one.
 */
export async function refreshPushToken(): Promise<boolean> {
  if (pushSetupProblem()) return true;
  try {
    const p = await Notifications.getPermissionsAsync();
    if (!p.granted) {
      if (!p.canAskAgain) setProblem("denied");
      return false;
    }
    return (await enablePushInner()) === "granted";
  } catch {
    /* tried again when the app comes back to the front */
    return false;
  }
}

export async function disablePush(): Promise<void> {
  await api.put<DeviceState>("/devices/current", { pushToken: null }).catch(() => undefined);
}

/** A daily study reminder made on the phone itself. `time` is "HH:MM". */
export async function setStudyReminder(on: boolean, time: string): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
  } catch {
    return;
  }
  if (!on) return;
  const [h = "19", m = "0"] = (time || "19:00").split(":");
  await Promise.resolve()
    .then(() => Notifications.scheduleNotificationAsync({
    content: { title: "Time to study", body: "Ten minutes is a good start.", data: { target: { screen: "home", web: "/dashboard" } } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: Number(h) || 19, minute: Number(m) || 0, channelId: "default" },
  }))
    .catch(() => undefined);
}

// The daily study reminder is made on this phone for the account that turned it on: signed out, it stops.
onRealSignOut(() => void setStudyReminder(false, "").catch(() => undefined));

/** Where a tapped notification leads. */
export function hrefFromPush(data: unknown): string {
  // Admin notices (new doubt, new enquiry, student falling behind): src/admin/push.ts
  const admin = adminHrefFromPush(data);
  if (admin) return admin;
  const d = data as Partial<PushData> | null | undefined;
  if (d?.target && typeof d.target === "object" && "screen" in d.target) {
    const href = hrefFor(d.target);
    if (href) return href;
  }
  if (d?.notificationId) return `/notification/${encodeURIComponent(String(d.notificationId))}`;
  return "/notifications";
}

/** The tap opens the thing itself, so the notice about it is read too: the server marks it when it is opened. Its own page does that by itself. */
export function readByTap(data: unknown, href: string): void {
  const id = (data as Partial<PushData> | null | undefined)?.notificationId;
  if (!id || href.startsWith("/notification/")) return;
  void api.get<unknown>(`/notifications/${encodeURIComponent(String(id))}`).then(
    () => noticeArrived("/notifications"),
    () => undefined,
  );
}

/** Notifications already opened in this run of the app. */
const handledTaps = new Set<string>();

/** Mounted once: opens the right screen when a notification is tapped, also when the tap started the app. */
export function usePushRouting(map: (href: string) => string = (h) => h): void {
  const phase = session.store.use((s) => s.phase);
  const pending = React.useRef<{ href: string; data: unknown } | null>(null);
  /** The new app gives its own addresses for the admin pages (src/next/nav/links.ts). */
  const mapped = React.useRef(map);
  React.useEffect(() => {
    mapped.current = map;
  });

  React.useEffect(() => {
    if (Platform.OS === "web") return;
    const open = (r: Notifications.NotificationResponse | null | undefined) => {
      try {
        // The tap that started the app is also reported by the listener, and Android keeps
        // giving the last tap back on later starts: open each notification once.
        const id = r?.notification?.request?.identifier ?? "";
        if (!r || (id && handledTaps.has(id))) return;
        if (id) handledTaps.add(id);
        try {
          Notifications.clearLastNotificationResponse?.();
        } catch {
          /* older native part */
        }
        const data: unknown = r.notification?.request?.content?.data;
        const href = mapped.current(hrefFromPush(data));
        if (session.store.get().phase === "ready") {
          router.push(href);
          readByTap(data, href);
        } else pending.current = { href, data };
      } catch {
        /* a tap that cannot be opened is ignored */
      }
    };
    let sub: { remove: () => void } | null = null;
    let arrived: { remove: () => void } | null = null;
    try {
      // It came while the app is open: the place it is about shows the new state at once.
      arrived = Notifications.addNotificationReceivedListener((n) => {
        if (session.store.get().phase === "ready") noticeArrived(hrefFromPush(n?.request?.content?.data));
      });
    } catch {
      /* On its own: without it a tapped notice must still open. */
    }
    try {
      void Notifications.getLastNotificationResponseAsync()
        .then((r) => open(r))
        .catch(() => undefined);
      sub = Notifications.addNotificationResponseReceivedListener((r) => open(r));
    } catch {
      /* push is optional */
    }
    return () => {
      try {
        sub?.remove();
        arrived?.remove();
      } catch {
        /* ignore */
      }
    };
  }, []);

  // Once signed in: give the server this phone's current push address (once per sign-in). It counts only when the
  // server has it: after a weak network, or a yes given in the phone's settings, it is tried when the app comes back.
  // Signed out, it is forgotten: the next sign-in in the same run (same or another person)
  // used to skip it, so that account got no notifications on this phone.
  const refreshed = React.useRef<"no" | "trying" | "yes">("no");
  const signIn = React.useRef(0);
  React.useEffect(() => {
    if (phase === "visitor") {
      refreshed.current = "no";
      signIn.current += 1;
    }
    if (phase !== "ready" || Platform.OS === "web") return;
    const give = () => {
      if (refreshed.current !== "no" || session.store.get().phase !== "ready") return;
      refreshed.current = "trying";
      const mine = signIn.current;
      // An answer that comes after a sign-out says nothing about the next account.
      void refreshPushToken().then((done) => {
        if (signIn.current === mine) refreshed.current = done ? "yes" : "no";
      });
    };
    give();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") give();
    });
    return () => sub.remove();
  }, [phase]);

  // A tap that arrived while the app was locked opens once the PIN is in.
  React.useEffect(() => {
    if (phase === "ready" && pending.current) {
      const { href, data } = pending.current;
      pending.current = null;
      try {
        router.push(href);
        readByTap(data, href);
      } catch {
        /* ignore */
      }
    }
  }, [phase]);
}

import * as Crypto from "expo-crypto";
import * as Device from "expo-device";
import { Platform } from "react-native";

import { fetchTransport } from "@/api/client";
import { watchTransport } from "@/api/online";
import { config } from "@/lib/config";
import { prefs, secure } from "@/lib/storage";
import { setBiometricEnabled } from "./biometric";
import { createSession } from "./session";

// The sample server is required only in a mock build: in a live build this is
// a constant, so the bundler leaves the sample data out of the app.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const mockServer: typeof import("@/api/mock/server") | null = process.env.EXPO_PUBLIC_API_MODE === "mock" ? require("@/api/mock/server") : null;

const signedOutListeners = new Set<() => void>();
const beforeSignOutTasks = new Set<() => Promise<void>>();
/** Run something before a chosen sign-out, while the tokens still work (send waiting saves). */
export function beforeSignOut(fn: () => Promise<void>): () => void {
  beforeSignOutTasks.add(fn);
  return () => void beforeSignOutTasks.delete(fn);
}

/** Run something whenever the phone is signed out (clear cached data). */
export function onSignedOut(fn: () => void): () => void {
  signedOutListeners.add(fn);
  return () => void signedOutListeners.delete(fn);
}

/** The one session of the running app. */
export const session = createSession({
  secure,
  prefs,
  // Every answer (or failure to reach the server) also tells the online state.
  transport: watchTransport(config.apiMode === "mock" && mockServer ? mockServer.mockTransport : fetchTransport),
  hash: (text) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text),
  randomId: () => Crypto.randomUUID().replace(/[^A-Za-z0-9-]/g, ""),
  device: () => ({
    name: Device.modelName ?? Device.deviceName ?? "Phone",
    platform: Platform.OS === "ios" ? "ios" : "android",
    appVersion: config.appVersion,
    osVersion: Device.osVersion ?? undefined,
  }),
  pinMaxTries: config.pin.maxTries,
  lockAfterMs: config.pin.lockAfterMs,
  secureOutlivesApp: Platform.OS === "ios",
  onSignedOut: () => {
    // Fingerprint or face unlock belongs to this sign-in: the next person chooses again.
    void setBiometricEnabled(false);
    signedOutListeners.forEach((fn) => fn());
  },
  // Test mode switch: the same clean-up as a sign-out (caches, waiting saves), but the phone stays signed in.
  onAccountSwitched: () => signedOutListeners.forEach((fn) => fn()),
  beforeSignOut: async () => {
    await Promise.all([...beforeSignOutTasks].map((fn) => fn().catch(() => undefined)));
  },
});

export const api = session.api;
export const useSession = session.store.use;

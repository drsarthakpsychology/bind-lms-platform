import { createClient, type ApiClient, type SessionEvent, type Transport } from "@/api/client";
import type { AuthTokens, DeviceInfo, Me, SignInResult, SignOutResult, TestModeSessionResult } from "@/api/contract";
import { meView } from "@/api/adapt";
import { ApiFailure } from "@/api/errors";
import { createStore } from "@/lib/store";
import type { KeyValue } from "@/lib/storage";
import { storeUrlOf } from "@/lib/store-url";
import { createPinVault, shouldLock, type Hasher } from "./pin";

/**
 * The session: who is signed in, and whether the app is open or locked.
 *
 *   loading  reading the keystore at start
 *   visitor  nobody signed in
 *   setPin   just signed in with email and password; must choose a PIN
 *   locked   signed in, PIN needed (every cold start, and after 5 minutes away)
 *   ready    open
 *
 * Tokens and the device id live in the keystore. The PIN is local to the
 * phone (see pin.ts). Five wrong PINs, "opened on another device", or an
 * ended account sign the phone out and say why on the next screen.
 */

export type Phase = "loading" | "visitor" | "setPin" | "locked" | "ready";
export type Notice = null | "device_replaced" | "account_expired" | "pin_tries" | "forgot_pin";
export type Gate = null | { kind: "update"; minVersion: string | null; storeUrl: string | null } | { kind: "paused"; message: string };

export type SessionState = { phase: Phase; me: Me | null; notice: Notice; gate: Gate; triesLeft: number };

const K = { tokens: "vibha.tokens.v1", device: "vibha.device.v1", me: "vibha.me.v1", adminReturn: "vibha.test-return.v1", installed: "vibha.installed.v1" } as const;

/** Test mode: the admin's own sign-in, kept while the phone is the test student. */
type AdminReturn = { tokens: AuthTokens; me: Me | null };

export type SessionDeps = {
  secure: KeyValue;
  /** Not secret: a copy of /me so the app can open without waiting for the network. */
  prefs: KeyValue;
  transport: Transport;
  hash: Hasher;
  /** A random id: letters, digits, dash. At least 16 characters. */
  randomId: () => string;
  now?: () => number;
  device?: () => Omit<DeviceInfo, "id">;
  pinMaxTries: number;
  lockAfterMs: number;
  /** iPhone: the keychain outlives the app, so a phone that deleted it (or was passed on) must not open on the old account. */
  secureOutlivesApp?: boolean;
  /** Called after any sign-out so caches can be cleared. */
  onSignedOut?: () => void;
  /** Called before a sign-out the person chose, while the tokens still work: send what is waiting. */
  beforeSignOut?: () => Promise<void>;
  /** Test mode: the phone changed account (admin to test student or back). Clear cached data and waiting saves. */
  onAccountSwitched?: () => void;
};

export function createSession(deps: SessionDeps) {
  const now = deps.now ?? Date.now;
  const store = createStore<SessionState>({ phase: "loading", me: null, notice: null, gate: null, triesLeft: deps.pinMaxTries });
  const pin = createPinVault({ store: deps.secure, hash: deps.hash, randomSalt: deps.randomId, maxTries: deps.pinMaxTries });
  let tokens: AuthTokens | null = null;
  let deviceId = "";
  let backgroundedAt: number | null = null;
  let lockAfterMs = deps.lockAfterMs;
  /** Test mode: the admin's tokens are kept on the phone (the phone is the test student now). */
  let adminReturn: AdminReturn | null = null;

  /** The tokens in memory are newer than the ones on the phone: a full phone could not write them down. */
  let unsaved = false;
  /**
   * The renewal itself worked, so a phone that can not write it down stays signed in. It is tried again whenever the
   * app leaves or comes to the front, because the old ones on the phone are used up.
   */
  async function saveTokens(): Promise<void> {
    if (!tokens) return;
    const mine = tokens;
    try {
      await deps.secure.set(K.tokens, JSON.stringify(mine));
      if (tokens === mine) unsaved = false;
      // Signed out while it was being written: nothing stays behind.
      if (!tokens) await deps.secure.remove(K.tokens);
    } catch {
      unsaved = true;
    }
  }

  async function clearLocal(): Promise<void> {
    tokens = null;
    unsaved = false;
    adminReturn = null;
    await Promise.all([deps.secure.remove(K.tokens), deps.secure.remove(K.adminReturn), deps.prefs.remove(K.me), pin.clear()]).catch(() => undefined);
    deps.onSignedOut?.();
  }

  /**
   * First run after an install, on a phone whose keychain outlives the app. The mark sits in the
   * app's own storage, which goes with the app. The saved profile counts as a mark too, and a
   * storage that cannot be read is never taken for a new install: nobody is signed out by mistake.
   */
  async function freshInstall(): Promise<boolean> {
    if (!deps.secureOutlivesApp) return false;
    try {
      const [mark, me] = await Promise.all([deps.prefs.get(K.installed), deps.prefs.get(K.me)]);
      if (!mark) await deps.prefs.set(K.installed, "1");
      return !mark && !me;
    } catch {
      return false;
    }
  }

  async function endSession(notice: Notice): Promise<void> {
    await clearLocal();
    store.set({ phase: "visitor", me: null, notice, triesLeft: deps.pinMaxTries });
  }

  function onSessionEvent(e: SessionEvent): void {
    // Test mode: the test student's sign-in ended (reset, or test mode switched off
    // elsewhere): go back to the admin instead of signing the phone out.
    if (adminReturn && (e.code === "unauthenticated" || e.code === "device_replaced" || e.code === "account_expired")) {
      void switchBack(false);
      return;
    }
    switch (e.code) {
      case "device_replaced":
        void endSession("device_replaced");
        break;
      case "account_expired":
        void endSession("account_expired");
        break;
      case "unauthenticated":
        // The refresh token is gone or was revoked: back to sign-in, quietly. Not while the
        // keystore is still being read at start: a call made then has no tokens yet, and must
        // never sign out the account that is about to be loaded.
        if (store.get().phase !== "visitor" && store.get().phase !== "loading") void endSession(null);
        break;
      case "photo_needed": {
        // The server wants a profile photo first: the photo step shows (src/screens/photo/step.tsx).
        const me = store.get().me;
        if (me && !me.photoAsk) store.set({ me: { ...me, photoAsk: "first" } });
        break;
      }
      case "number_needed": {
        // The page about the number comes first (src/number/own.ts).
        const me = store.get().me;
        if (me && !me.numberAsk) store.set({ me: { ...me, numberAsk: { why: e.details.why === "missing" ? "missing" : "told", hidden: e.details.hidden === true } } });
        break;
      }
      case "account_blocked":
        store.set({ gate: { kind: "paused", message: e.message } });
        break;
      case "upgrade_required":
        store.set({ gate: { kind: "update", minVersion: typeof e.details.minVersion === "string" ? e.details.minVersion : null, storeUrl: storeUrlOf(e.details.storeUrl) } });
        break;
    }
  }

  const api: ApiClient = createClient({
    transport: deps.transport,
    onSessionEvent,
    tokens: {
      get: () => tokens,
      set: async (t) => {
        tokens = t;
        await saveTokens();
      },
      deviceId: () => deviceId,
    },
  });

  async function setMe(raw: Me): Promise<void> {
    const me = meView(raw);
    store.set({ me });
    await deps.prefs.set(K.me, JSON.stringify(me)).catch(() => undefined);
  }

  /** Send what is waiting (a few seconds at most) before the account changes. */
  async function flushWaiting(): Promise<void> {
    if (tokens && deps.beforeSignOut) await Promise.race([deps.beforeSignOut().catch(() => undefined), new Promise((r) => setTimeout(r, 5000))]);
  }

  /** Test mode: back to the admin's own tokens. `tellServer` ends the test student's sign-in on the server. */
  async function switchBack(tellServer: boolean): Promise<boolean> {
    const back = adminReturn;
    if (!back) return false;
    adminReturn = null;
    if (tellServer) {
      await flushWaiting();
      await api.post<SignOutResult>("/auth/sign-out").catch(() => undefined);
    }
    tokens = back.tokens;
    await deps.secure.set(K.tokens, JSON.stringify(back.tokens)).catch(() => undefined);
    await deps.secure.remove(K.adminReturn).catch(() => undefined);
    deps.onAccountSwitched?.();
    if (back.me) await setMe(back.me);
    store.set({ gate: null, notice: null });
    return true;
  }

  return {
    store,
    api,
    pin,
    deviceId: () => deviceId,
    hasTokens: () => tokens !== null,
    /** Headers for a file the app fetches itself (materials, uploads): the bearer token and the device id. Refreshes first if the token is about to run out. */
    async authHeaders(): Promise<Record<string, string>> {
      if (tokens && Date.parse(tokens.expiresAt) - now() < 60_000) await api.get("/me").catch(() => undefined);
      return tokens ? { Authorization: `Bearer ${tokens.accessToken}`, "X-App-Device-Id": deviceId } : {};
    },
    /** Let /config change the lock time without a release. */
    setLockAfter(ms: number) {
      if (ms > 0) lockAfterMs = ms;
    },

    /** Read the keystore and decide the first screen. */
    async boot(): Promise<void> {
      // The keystore reads run side by side, not one after another: the splash lifts sooner.
      const [storedId, found, fresh] = await Promise.all([deps.secure.get(K.device).catch(() => null), deps.secure.get(K.tokens).catch(() => null), freshInstall()]);
      // The phone's id stays: it is the same phone, and must not use up a phone change.
      if (fresh) await clearLocal();
      const raw = fresh ? null : found;
      let id = storedId;
      if (!id || !/^[A-Za-z0-9._-]{16,80}$/.test(id)) {
        id = deps.randomId();
        await deps.secure.set(K.device, id).catch(() => undefined);
      }
      deviceId = id;
      if (!raw) {
        store.set({ phase: "visitor" });
        return;
      }
      try {
        tokens = JSON.parse(raw) as AuthTokens;
      } catch {
        tokens = null;
      }
      if (!tokens?.refreshToken) {
        await clearLocal();
        store.set({ phase: "visitor" });
        return;
      }
      const [kept, cached, hasPin, tries] = await Promise.all([
        deps.secure.get(K.adminReturn).catch(() => null),
        deps.prefs.get(K.me).catch(() => null),
        pin.has(),
        pin.triesLeft(),
      ]);
      try {
        const parsed = kept ? (JSON.parse(kept) as AdminReturn) : null;
        adminReturn = parsed?.tokens?.refreshToken ? parsed : null;
      } catch {
        adminReturn = null;
      }
      let me: Me | null = null;
      try {
        me = cached ? meView(JSON.parse(cached)) : null;
      } catch {
        me = null;
      }
      store.set({ phase: hasPin ? "locked" : "setPin", me, triesLeft: hasPin ? tries : deps.pinMaxTries });
    },

    /** Email and password, once. Then the PIN takes over. Throws ApiFailure with the server's message. */
    async signIn(email: string, password: string): Promise<void> {
      const device: DeviceInfo = { id: deviceId, ...(deps.device?.() ?? { name: "Phone", platform: "android" }) };
      const r = await api.post<SignInResult>("/auth/sign-in", { email: email.trim().toLowerCase(), password, device }, { auth: false });
      if (!r?.tokens?.accessToken || !r.tokens.refreshToken || !r.me) throw new ApiFailure("server_error", "The server gave an answer the app did not understand. Try again.");
      tokens = r.tokens;
      await deps.secure.set(K.tokens, JSON.stringify(r.tokens));
      await pin.clear();
      await setMe(r.me);
      store.set({ phase: "setPin", notice: null, gate: null, triesLeft: deps.pinMaxTries });
    },

    async choosePin(value: string): Promise<void> {
      await pin.set(value);
      store.set({ phase: "ready", triesLeft: deps.pinMaxTries });
    },

    /** True when the PIN opened the app. The fifth wrong try signs out. */
    async unlock(value: string): Promise<boolean> {
      const r = await pin.verify(value);
      if (r.ok) {
        backgroundedAt = null;
        store.set({ phase: "ready", triesLeft: deps.pinMaxTries });
        return true;
      }
      if (r.lockedOut) {
        await this.signOut("pin_tries");
        return false;
      }
      store.set({ triesLeft: r.triesLeft });
      return false;
    },

    /**
     * Settings > Change PIN, step one: is this the current PIN? A wrong one
     * counts like a wrong try on the lock screen; the fifth signs out.
     */
    async checkPin(value: string): Promise<{ ok: boolean; triesLeft: number }> {
      const r = await pin.verify(value);
      if (r.ok) {
        store.set({ triesLeft: deps.pinMaxTries });
        return { ok: true, triesLeft: deps.pinMaxTries };
      }
      if (r.lockedOut) {
        await this.signOut("pin_tries");
        return { ok: false, triesLeft: 0 };
      }
      store.set({ triesLeft: r.triesLeft });
      return { ok: false, triesLeft: r.triesLeft };
    },

    /** Settings > Change PIN, last step (after checkPin said yes). */
    async changePin(value: string): Promise<void> {
      await pin.set(value);
      store.set({ triesLeft: deps.pinMaxTries });
    },

    /** The phone's fingerprint or face check matched on the lock screen: open, like a right PIN. */
    openWithBiometric(): void {
      if (store.get().phase !== "locked") return;
      backgroundedAt = null;
      store.set({ phase: "ready" });
    },

    /** Forgot the PIN: sign out; signing in with the password again lets them choose a new one. */
    async forgotPin(): Promise<void> {
      await this.signOut("forgot_pin");
    },

    /** Test mode: the phone is the admin's test student right now. */
    isTestStudent: () => adminReturn !== null,

    /**
     * Test mode: use the student side as the admin's hidden test student. The
     * admin's tokens stay in the keystore for the way back (no password, no PIN
     * change). Throws ApiFailure with the server's message.
     */
    async openTestStudent(): Promise<void> {
      if (!tokens) throw new ApiFailure("unauthenticated", "Please sign in again.");
      if (adminReturn) return;
      const device: DeviceInfo = { id: deviceId, ...(deps.device?.() ?? { name: "Phone", platform: "android" }) };
      const r = await api.post<TestModeSessionResult>("/test-mode/session", { device });
      if (!r?.tokens?.accessToken || !r.tokens.refreshToken || !r.me) throw new ApiFailure("server_error", "The server gave an answer the app did not understand. Try again.");
      await flushWaiting();
      adminReturn = { tokens, me: store.get().me };
      await deps.secure.set(K.adminReturn, JSON.stringify(adminReturn));
      tokens = r.tokens;
      await deps.secure.set(K.tokens, JSON.stringify(r.tokens));
      deps.onAccountSwitched?.();
      await setMe(r.me);
    },

    /** Test mode: back to the admin. False when the phone was not the test student. */
    backToAdmin: () => switchBack(true),

    async signOut(notice: Notice = null): Promise<void> {
      // Test mode: "Sign out" as the test student goes back to the admin.
      if (adminReturn && notice === null) {
        await switchBack(true);
        return;
      }
      // Signing out by choice, to choose a new PIN, or after too many wrong PINs: send the saves still on the phone first,
      // for a few seconds at most, or that watch time and progress would be thrown away.
      if (tokens && (notice === null || notice === "forgot_pin" || notice === "pin_tries") && deps.beforeSignOut) {
        await Promise.race([deps.beforeSignOut().catch(() => undefined), new Promise((r) => setTimeout(r, 5000))]);
      }
      if (tokens) {
        // Tell the server, but never let a failure keep the phone signed in.
        await api.post<SignOutResult>("/auth/sign-out").catch(() => undefined);
      }
      await endSession(notice);
    },

    async refreshMe(): Promise<Me | null> {
      try {
        const me = await api.get<Me>("/me");
        await setMe(me);
        if (store.get().gate?.kind === "paused") store.set({ gate: null });
        return me;
      } catch (e) {
        if (e instanceof ApiFailure && e.code === "network") return store.get().me;
        return store.get().me;
      }
    },

    /** Save a fresh copy of /me (the Me query calls this). */
    setMe,
    /** Lock now (the lock screen shows; used by the dev screenshots and tests). */
    lock() {
      if (store.get().phase === "ready") void pin.triesLeft().then((triesLeft) => store.set({ phase: "locked", triesLeft }));
    },

    clearNotice() {
      store.set({ notice: null });
    },
    clearGate() {
      store.set({ gate: null });
    },

    /** The app went to the background. */
    onBackground() {
      if (unsaved) void saveTokens();
      if (backgroundedAt === null) backgroundedAt = now();
    },
    /** The app came back. Locks if it was away for 5 minutes or more. */
    onForeground() {
      if (unsaved) void saveTokens();
      const away = backgroundedAt;
      backgroundedAt = null;
      if (store.get().phase === "ready" && shouldLock(away, now(), lockAfterMs)) {
        void pin.triesLeft().then((triesLeft) => store.set({ phase: "locked", triesLeft }));
      }
    },
  };
}

export type Session = ReturnType<typeof createSession>;

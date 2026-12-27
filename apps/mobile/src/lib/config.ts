import Constants from "expo-constants";

/**
 * Every default the owner may want to change lives here.
 */
const extra = (Constants.expoConfig?.extra ?? {}) as { apiUrl?: string; apiMode?: string; site?: string; facebookAppId?: string; cacheShape?: string; beside?: boolean };

export const config = {
  appName: "Vibha Psychology",
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? extra.apiUrl ?? "https://vibhapsychology.com/api/app/v1",
  /** "mock": fixtures inside the app. "live": the real server. */
  apiMode: (process.env.EXPO_PUBLIC_API_MODE ?? extra.apiMode ?? "live") as "mock" | "live",
  site: extra.site ?? "https://vibhapsychology.com",
  /** Instagram asks for a Facebook app id to open its Story editor straight away. Without one, "Add to Instagram" lets Instagram ask Story, Feed or Chats. */
  facebookAppId: (extra.facebookAppId ?? "").trim() || null,
  appVersion: Constants.expoConfig?.version ?? "1.0.0",
  /** The build number, which goes up on every upload even when the version stays. Sent with every call (X-App-Build). */
  appBuild: String(Constants.expoConfig?.android?.versionCode ?? Constants.expoConfig?.ios?.buildNumber ?? "1"),
  /** The new app standing beside today's, with an id of its own (app.config.ts, BESIDE). */
  beside: extra.beside === true,
  /** Changes only when the shape of the saved server answers does (app.config.ts). Without it, every build counts as a new shape. */
  cacheShape: extra.cacheShape ?? `b${String(Constants.expoConfig?.android?.versionCode ?? Constants.expoConfig?.ios?.buildNumber ?? "1")}`,
  pin: {
    length: 4,
    /** Lock after this long in the background. */
    lockAfterMs: 5 * 60 * 1000,
    /** This many wrong tries signs the account out. */
    maxTries: 5,
  },
  /** Send the watch position this often while a lecture plays. */
  progressPingMs: 15_000,
  /** A lecture counts as watched from this share. */
  completeAt: 0.9,
  /** Fingerprint or face unlock as an opt-in in Settings (src/auth/biometric.ts). False hides the switch everywhere. */
  biometrics: true,
} as const;

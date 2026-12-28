import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import type { ConfigContext, ExpoConfig } from "expo/config";
import { AndroidConfig, withAndroidManifest, type ConfigPlugin } from "expo/config-plugins";

/**
 * One place for the app's identity. Store name: "Vibha Psychology".
 * The package id never changes once the app is on Google Play.
 */
const STORE_NAME = "Vibha Psychology";
const PACKAGE = "com.vibhapsychology.app";
/**
 * Two settings. VIBHA_LOOK=next: the pages of app-next/ instead of app/, with the new look's fonts. Without it
 * everything below is exactly today's app.
 */
const NEXT = process.env.VIBHA_LOOK === "next";
/**
 * And where the new app stands. Unless VIBHA_PLACE=instead is said, its Android build is an app of its own beside
 * today's: another id and link word, and it leaves the website's links to today's app. So both can be on one phone and
 * it can never install over the live one. With `instead` it has the real id and is an update of today's app.
 * iPhone has no live app, so the new app keeps the real name and id there.
 * When the new app becomes the only one, everything that asks for BESIDE goes.
 */
const BESIDE = NEXT && process.env.VIBHA_PLACE !== "instead";
const APP_NAME = STORE_NAME;
const ANDROID_PACKAGE = BESIDE ? `${PACKAGE}.next` : PACKAGE;
const SITE = "vibhapsychology.com";
const BLUE = "#2a37e8";
const CAMERA_WHY = "Vibha Psychology uses the camera to scan the attendance code at your session, and to take your profile photo and photos of your written answers.";
/**
 * Firebase file for push on Android. The build adds it when the owner has given it
 * (GitHub secret GOOGLE_SERVICES_JSON, written to apps/mobile/google-services.json by the
 * build; or a path in GOOGLE_SERVICES_FILE, as expo.dev file variables give it).
 */
function googleServices(): string | undefined {
  // A Firebase file that does not name this app's id stops the Android build. The new app beside today's then
  // builds without it (no push) until Firebase knows its id too.
  const forThisApp = (file: string) => !BESIDE || fs.readFileSync(file, "utf8").includes(`"${ANDROID_PACKAGE}"`);
  const given = process.env.GOOGLE_SERVICES_FILE;
  if (given && fs.existsSync(given)) return forThisApp(given) ? given : undefined;
  const own = path.join(__dirname, "google-services.json");
  return fs.existsSync(own) && forThisApp(own) ? "./google-services.json" : undefined;
}
const GOOGLE_SERVICES = googleServices();
/** The Expo project id push tokens need (GitHub variable EAS_PROJECT_ID). A made-up value is ignored. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EAS_PROJECT_ID = UUID.test((process.env.EAS_PROJECT_ID ?? "").trim()) ? (process.env.EAS_PROJECT_ID ?? "").trim() : undefined;
/**
 * The shape of the server answers the app keeps on the phone, as a short code made from the
 * files that define them. An update that leaves these files alone keeps what is saved on the
 * phone (src/api/queries.ts, CACHE_SHAPE). Comments and spacing do not count.
 */
const SHAPE_FILES = ["src/api/contract.ts", "src/api/adapt.ts", "src/api/adapt-core.ts", "src/api/adapt-learn.ts", "src/api/map-wall.ts", "src/api/learn.ts", "src/api/queries.ts", "src/clinic/contract.ts", "src/clinic/safe.ts", "src/clinic/plan.ts", "src/clinic/papers.ts", "src/clinic/rounds.ts", "src/clinic/teams.ts", "src/clinic/online.ts", "src/library/quick-notes.ts", "src/library/quick-notes-types.ts", "src/practise/contract.ts", "src/practise/api.ts"];
export function cacheShape(read: (file: string) => string = (f) => fs.readFileSync(path.join(__dirname, f), "utf8")): string {
  const bare = SHAPE_FILES.map((f) => read(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s+/g, ""));
  return crypto.createHash("sha256").update(bare.join("\n")).digest("hex").slice(0, 12);
}

/**
 * Version shown in the stores. Raise it by hand for each public release (1.0.0, 1.0.1, 1.1.0).
 * The build number (Android versionCode, iPhone buildNumber) must go up on every upload:
 * the release workflow sets APP_BUILD_NUMBER from its run number, so nobody has to remember.
 */
const VERSION = "1.0.0";
const BUILD_NUMBER = Math.max(1, Number.parseInt(process.env.APP_BUILD_NUMBER ?? "1", 10) || 1);
/** Google Play requires apps to target Android 16 (API 36) since 31 August 2026. Raise when Play raises it. */
const TARGET_SDK = 36;

/**
 * Android: turning the phone (and folding, resizing, a keyboard) must never
 * restart the app's screen, or a lecture in full screen would close and start
 * over. The app handles these changes itself; this makes sure the main screen
 * says so, whatever the build template has.
 */
const HANDLED_CHANGES = ["keyboard", "keyboardHidden", "orientation", "screenSize", "screenLayout", "smallestScreenSize", "uiMode"];
export const withHandledConfigChanges: ConfigPlugin = (cfg) =>
  withAndroidManifest(cfg, (mod) => {
    const main = AndroidConfig.Manifest.getMainActivityOrThrow(mod.modResults);
    const have = (main.$["android:configChanges"] ?? "").split("|").filter(Boolean);
    main.$["android:configChanges"] = [...new Set([...have, ...HANDLED_CHANGES])].join("|");
    return mod;
  });

export default (ctx: ConfigContext): ExpoConfig => withHandledConfigChanges(base(ctx));

const NEXT_FONTS = ["Text", "Medium", "Bold", "Narrow", "NarrowBold", "Number", "Stamp"].map((n) => `VArchivo-${n}`).concat("VBricolage-Title", "VBricolage-Display", "VLiterata-Text", "VLiterata-Bold", "VLiterata-Italic").map((n) => `./assets/fonts/next/${n}.ttf`);

const base = ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: APP_NAME,
  slug: "vibha-psychology",
  owner: undefined,
  version: VERSION,
  scheme: BESIDE ? "vibhanew" : "vibha",
  // Portrait and landscape are both allowed by the system; the app holds
  // portrait everywhere except the lecture player (src/lib/orientation.ts).
  orientation: "default",
  userInterfaceStyle: "automatic",
  icon: "./assets/images/icon.png",
  ios: {
    bundleIdentifier: PACKAGE,
    ...(BESIDE ? { scheme: "vibha" } : null),
    buildNumber: String(BUILD_NUMBER),
    // iPhone only for now: an iPad listing would need its own screenshots and layouts.
    // iPads can still run the iPhone app.
    supportsTablet: false,
    // Links open the app; webcredentials: a password saved on the website is offered in the app.
    associatedDomains: [`applinks:${SITE}`, `webcredentials:${SITE}`],
    // Uses only standard HTTPS: answers "No" to the export-compliance question for every upload.
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      ...(BESIDE ? { CFBundleDisplayName: STORE_NAME } : null),
      // Every connection is HTTPS to vibhapsychology.com and the video host: no plain-HTTP exceptions.
      NSAppTransportSecurity: { NSAllowsArbitraryLoads: false },
      // The microphone string comes from the expo-audio plugin below. No background modes:
      // lectures and audio stop when the app leaves the screen (and Apple rejects unused ones).
      // Screen recording and mirroring are detected by modules/capture-guard, which hides and
      // pauses video; it needs no permission string.
      // NSFaceIDUsageDescription comes from the expo-local-authentication plugin below.
      // "Save Image" in the iPhone share sheet (badge and certificate pictures): without this text iPhone closes the app.
      NSPhotoLibraryAddUsageDescription: "Vibha Psychology saves a picture to your photos only when you choose Save Image for your badge or certificate.",
    },
    privacyManifests: {
      // What the app collects, as Apple's privacy manifest needs it. The same list as the Google Play answers
      // (docs/play/DATA_SAFETY_ANSWERS.md) in Apple's words: in-app messages are "emails or text messages",
      // files, doubts and written answers are "other user content". The App Store page says the same
      // (docs/release/APP_STORE_LISTING.md). A test keeps the list (__tests__/iphone-ready.test.tsx).
      NSPrivacyTracking: false,
      NSPrivacyTrackingDomains: [],
      NSPrivacyCollectedDataTypes: [
        { NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypeName", NSPrivacyCollectedDataTypeLinked: true, NSPrivacyCollectedDataTypeTracking: false, NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"] },
        { NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypePhoneNumber", NSPrivacyCollectedDataTypeLinked: true, NSPrivacyCollectedDataTypeTracking: false, NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"] },
        { NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypePhotosorVideos", NSPrivacyCollectedDataTypeLinked: true, NSPrivacyCollectedDataTypeTracking: false, NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"] },
        { NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypeEmailAddress", NSPrivacyCollectedDataTypeLinked: true, NSPrivacyCollectedDataTypeTracking: false, NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"] },
        { NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypeUserID", NSPrivacyCollectedDataTypeLinked: true, NSPrivacyCollectedDataTypeTracking: false, NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"] },
        { NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypeDeviceID", NSPrivacyCollectedDataTypeLinked: true, NSPrivacyCollectedDataTypeTracking: false, NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"] },
        { NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypeAudioData", NSPrivacyCollectedDataTypeLinked: true, NSPrivacyCollectedDataTypeTracking: false, NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"] },
        { NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypeEmailsOrTextMessages", NSPrivacyCollectedDataTypeLinked: true, NSPrivacyCollectedDataTypeTracking: false, NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"] },
        { NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypeOtherUserContent", NSPrivacyCollectedDataTypeLinked: true, NSPrivacyCollectedDataTypeTracking: false, NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"] },
        { NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypeProductInteraction", NSPrivacyCollectedDataTypeLinked: true, NSPrivacyCollectedDataTypeTracking: false, NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"] },
      ],
      NSPrivacyAccessedAPITypes: [
        // AsyncStorage and the saved settings use UserDefaults for the app's own data only.
        { NSPrivacyAccessedAPIType: "NSPrivacyAccessedAPICategoryUserDefaults", NSPrivacyAccessedAPITypeReasons: ["CA92.1"] },
        { NSPrivacyAccessedAPIType: "NSPrivacyAccessedAPICategoryFileTimestamp", NSPrivacyAccessedAPITypeReasons: ["C617.1", "3B52.1"] },
        { NSPrivacyAccessedAPIType: "NSPrivacyAccessedAPICategorySystemBootTime", NSPrivacyAccessedAPITypeReasons: ["35F9.1"] },
        { NSPrivacyAccessedAPIType: "NSPrivacyAccessedAPICategoryDiskSpace", NSPrivacyAccessedAPITypeReasons: ["E174.1"] },
      ],
    },
  },
  android: {
    package: ANDROID_PACKAGE,
    versionCode: BUILD_NUMBER,
    // No cloud or cable backup of the app's data (sign-in details, the PIN, saved answers).
    allowBackup: false,
    googleServicesFile: GOOGLE_SERVICES,
    adaptiveIcon: {
      foregroundImage: "./assets/images/adaptive-foreground.png",
      backgroundImage: "./assets/images/adaptive-background.png",
      monochromeImage: "./assets/images/adaptive-monochrome.png",
      backgroundColor: BLUE,
    },
    predictiveBackGestureEnabled: true,
    softwareKeyboardLayoutMode: "resize",
    // USE_BIOMETRIC: the opt-in fingerprint or face unlock (Settings > This phone); a normal permission, no prompt.
    // CAMERA: only when a student scans the attendance code, or takes their profile photo or a photo of a written answer. RECORD_AUDIO: only for a spoken answer.
    // Each is asked for at that moment, after a line that says why (src/screens/permission-ask.tsx).
    permissions: ["POST_NOTIFICATIONS", "VIBRATE", "RECORD_AUDIO", "MODIFY_AUDIO_SETTINGS", "USE_BIOMETRIC", "CAMERA"],
    // The microphone is asked for only when a student records an assignment answer.
    // Files are chosen with the system picker, which needs no storage permission. READ_MEDIA_IMAGES
    // comes from expo-screen-capture's screenshot listener, which the app does not use (it blocks
    // capture with FLAG_SECURE); Google Play rejects apps that ask for photo access without a core need.
    blockedPermissions: [
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
      "android.permission.READ_MEDIA_IMAGES",
      "android.permission.READ_MEDIA_VIDEO",
      "android.permission.SYSTEM_ALERT_WINDOW",
      // The attendance code screen brightens only its own window (expo-brightness), never the phone's setting.
      "android.permission.WRITE_SETTINGS",
      // DETECT_SCREEN_CAPTURE must stay allowed: expo-screen-capture asks for it as it starts, and Android 14 and newer
      // close the app at once without it (build 327).
      // Not needed: the app never plays or records in the background.
      "android.permission.FOREGROUND_SERVICE",
      "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK",
      "android.permission.FOREGROUND_SERVICE_MICROPHONE",
      // Files, photos, sound and place: never read directly.
      "android.permission.READ_MEDIA_AUDIO",
      "android.permission.READ_MEDIA_VISUAL_USER_SELECTED",
      "android.permission.ACCESS_FINE_LOCATION",
      "android.permission.ACCESS_COARSE_LOCATION",
      // No advertising: the advertising id is never read.
      "com.google.android.gms.permission.AD_ID",
    ],
    // Links to the website open the app once /.well-known/assetlinks.json carries the signing fingerprint
    // (ANDROID_SHA256_FINGERPRINTS on Vercel; push and links guide).
    intentFilters: [
      {
        action: "VIEW",
        autoVerify: true,
        // Same list as APP_LINK_PATHS in src/lib/app-links.ts (the website). Never /set-password:
        // its reset link keeps the sign-in after "#", which only the website reads.
        data: [
          { scheme: "https", host: SITE, pathPrefix: "/setup" },
          { scheme: "https", host: SITE, pathPrefix: "/dashboard" },
          { scheme: "https", host: SITE, pathPrefix: "/courses" },
          { scheme: "https", host: SITE, pathPrefix: "/study" },
          { scheme: "https", host: SITE, pathPrefix: "/doubts" },
          { scheme: "https", host: SITE, pathPrefix: "/notifications" },
          { scheme: "https", host: SITE, pathPrefix: "/verify" },
          { scheme: "https", host: SITE, pathPrefix: "/achievements" },
          { scheme: "https", host: SITE, pathPrefix: "/practice" },
          { scheme: "https", host: SITE, pathPrefix: "/games" },
          { scheme: "https", host: SITE, pathPrefix: "/prep" },
          { scheme: "https", host: SITE, pathPrefix: "/tools" },
          { scheme: "https", host: SITE, pathPrefix: "/journey" },
          { scheme: "https", host: SITE, pathPrefix: "/progress" },
          { scheme: "https", host: SITE, pathPrefix: "/leaderboard" },
          { scheme: "https", host: SITE, pathPrefix: "/clinic" },
          { scheme: "https", host: SITE, pathPrefix: "/schedule" },
          { scheme: "https", host: SITE, pathPrefix: "/attendance" },
          { scheme: "https", host: SITE, pathPrefix: "/leave" },
          { scheme: "https", host: SITE, pathPrefix: "/opd" },
          { scheme: "https", host: SITE, pathPrefix: "/calls" },
          { scheme: "https", host: SITE, pathPrefix: "/me/requests" },
          { scheme: "https", host: SITE, pathPrefix: "/me/record" },
          { scheme: "https", host: SITE, pathPrefix: "/team" },
          { scheme: "https", host: SITE, pathPrefix: "/assignments" },
          { scheme: "https", host: SITE, pathPrefix: "/revise" },
        ],
        category: ["BROWSABLE", "DEFAULT"],
      },
    ],
    // Website links stay with today's app.
    ...(BESIDE ? { intentFilters: [] } : null),
  },
  web: { bundler: "metro", output: "single", favicon: "./assets/images/favicon.png" },
  plugins: [
    NEXT ? ["expo-router", { root: "app-next" }] : "expo-router",
    [
      "expo-font",
      {
        fonts: [
          "./assets/fonts/Archivo-420.ttf",
          "./assets/fonts/Archivo-500.ttf",
          "./assets/fonts/Archivo-600.ttf",
          "./assets/fonts/Archivo-650.ttf",
          "./assets/fonts/Archivo-700.ttf",
          "./assets/fonts/Archivo-750.ttf",
          "./assets/fonts/Archivo-800.ttf",
          "./assets/fonts/Archivo-Wordmark.ttf",
          "./assets/fonts/Silkscreen.ttf",
          "./assets/fonts/PixDigits.ttf",
          "./assets/fonts/Kalam-Regular.ttf",
          "./assets/fonts/Kalam-Bold.ttf",
          ...(NEXT ? NEXT_FONTS : []),
        ],
      },
    ],
    [
      "expo-splash-screen",
      {
        // The VIBHA wordmark on blue, in light and dark mode alike (assets/brand, scripts/make-assets.py).
        image: "./assets/images/splash.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: BLUE,
        dark: { image: "./assets/images/splash.png", backgroundColor: BLUE },
      },
    ],
    "expo-secure-store",
    ["expo-local-authentication", { faceIDPermission: "Vibha Psychology can use Face ID to unlock the app instead of your PIN." }],
    // Admins pick a signature image for certificates from their photos. The system photo picker
    // needs no storage permission; its camera is used only for the profile photo and photos of written answers.
    // Never set cameraPermission: false here: expo-image-picker then strips CAMERA from the whole app
    // (tools:node="remove"), which silently breaks the attendance scanner and hides it in Android settings.
    ["expo-image-picker", { photosPermission: "Vibha Psychology opens your photos only when you choose one: your profile photo, photos of your written answers, or for admins a signature or a lecture video.", cameraPermission: CAMERA_WHY }],
    // Recording and playback happen only while the app is open. Both background options are off: the plugin's
    // default adds a media playback service plus FOREGROUND_SERVICE permissions (a Play declaration) and the iPhone audio mode.
    ["expo-audio", { microphonePermission: "Vibha Psychology uses the microphone only when you record an answer to an assignment.", enableBackgroundPlayback: false, enableBackgroundRecording: false }],
    // mode "production": TestFlight and App Store builds use Apple's real push service. The default ("development")
    // does not match an App Store signing profile, so the signed build would fail or get no messages.
    ["expo-notifications", { icon: "./assets/images/notification.png", color: BLUE, defaultChannel: "default", mode: "production" }],
    // The attendance QR scanner (barcode scanning only; no photos, no video, no microphone).
    ["expo-camera", { cameraPermission: CAMERA_WHY, microphonePermission: false, recordAudioAndroid: false }],
    ["expo-video", { supportsBackgroundPlayback: false, supportsPictureInPicture: false }],
    ["expo-screen-orientation", { initialOrientation: "DEFAULT" }],
    ["expo-build-properties", { android: { minSdkVersion: 24, targetSdkVersion: TARGET_SDK } }],
    // Android: up to 16 requests at a time to the server instead of OkHttp's 5, so a tap never waits behind loading ahead.
    "./plugins/with-http-lanes",
  ],
  experiments: { typedRoutes: false },
  extra: {
    // Where the app talks to. Change here or with EXPO_PUBLIC_API_URL at build time.
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? `https://${SITE}/api/app/v1`,
    // "mock" serves fixtures from inside the app (no server needed). "live" calls apiUrl.
    apiMode: process.env.EXPO_PUBLIC_API_MODE ?? "live",
    site: `https://${SITE}`,
    // Instagram's Story editor opens straight away only with a Facebook app id (GitHub variable FACEBOOK_APP_ID, digits only).
    // Without it, "Add to Instagram" still opens Instagram, which asks Story, Feed or Chats.
    facebookAppId: /^\d{5,20}$/.test((process.env.FACEBOOK_APP_ID ?? "").trim()) ? (process.env.FACEBOOK_APP_ID ?? "").trim() : undefined,
    cacheShape: cacheShape(),
    // The new app beside today's: it is not on /app, so it never offers what is there as its own update.
    ...(BESIDE ? { beside: true } : null),
    eas: { projectId: EAS_PROJECT_ID },
    // What this build has for push, so Settings can say plainly when notifications are not set up.
    push: { projectId: Boolean(EAS_PROJECT_ID), firebase: Boolean(GOOGLE_SERVICES) },
  },
});

/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Test setup: the mock API, and stand-ins for native parts that do not exist
 * in Node (keystore, haptics, video, notifications, bottom sheets).
 */
process.env.EXPO_PUBLIC_API_MODE = "mock";

require("react-native-gesture-handler/jestSetup");

// FlashList draws a window of rows from measured layout, and there is no layout in Node: here it
// draws every row, header and footer in a plain ScrollView, so tests can find any row.
// __tests__/r7-lists.test.tsx runs the real FlashList to check that it draws only a window.
type MockFlashProps = { data?: readonly unknown[] | null; renderItem?: (a: { item: unknown; index: number; target: string }) => unknown; keyExtractor?: (item: unknown, index: number) => string; ListHeaderComponent?: unknown; ListFooterComponent?: unknown; ListEmptyComponent?: unknown; [k: string]: unknown };
jest.mock("@shopify/flash-list", () => {
  const React = require("react");
  const RN = require("react-native");
  const part = (P: unknown) => (P == null ? null : React.isValidElement(P) ? P : React.createElement(P));
  const FlashList = React.forwardRef(function FlashList({ data, renderItem, keyExtractor, ListHeaderComponent, ListFooterComponent, ListEmptyComponent, ...rest }: MockFlashProps, ref: unknown) {
    const rows = data ?? [];
    return React.createElement(
      RN.ScrollView,
      { ...rest, ref },
      part(ListHeaderComponent),
      rows.length ? rows.map((item, index) => React.createElement(React.Fragment, { key: keyExtractor ? keyExtractor(item, index) : String(index) }, renderItem?.({ item, index, target: "Cell" }))) : part(ListEmptyComponent),
      part(ListFooterComponent),
    );
  });
  return { FlashList };
});

jest.mock("react-native-worklets", () => ({ scheduleOnRN: (fn: Function, ...rest: unknown[]) => fn(...rest), scheduleOnUI: (fn: Function, ...rest: unknown[]) => fn(...rest), runOnJS: (fn: unknown) => fn, runOnUI: (fn: unknown) => fn }));
// A small stand-in for Reanimated: values are plain, animations finish at once.
jest.mock("react-native-reanimated", () => {
  const RN = require("react-native");
  // Layout animation builders: any chain (.delay().springify().damping()...) returns itself.
  const anim = (): unknown => {
    const a: unknown = new Proxy(function () {}, { get: (_t, k) => (k === "then" ? undefined : () => a), apply: () => a });
    return a;
  };
  const Easing = { bezier: () => (t: number) => t, inOut: () => (t: number) => t, out: () => (t: number) => t, quad: (t: number) => t, linear: (t: number) => t };
  const mutable = (v: unknown) => {
    const sv = { value: v, get: () => sv.value, set: (n: unknown) => void (sv.value = typeof n === "function" ? (n as Function)(sv.value) : n) };
    return sv;
  };
  const Animated = { View: RN.View, Text: RN.Text, ScrollView: RN.ScrollView, createAnimatedComponent: (c: unknown) => c };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    Easing,
    // A real hook: the same value object for the life of the component, like on a phone.
    useSharedValue: (v: unknown) => require("react").useState(() => mutable(v))[0],
    makeMutable: (v: unknown) => mutable(v),
    useAnimatedStyle: (fn: () => object) => fn(),
    useAnimatedProps: (fn: () => object) => fn(),
    withTiming: (v: unknown) => v,
    withSpring: (v: unknown) => v,
    // Gesture Handler 3 asks whether a prop is a shared value.
    isSharedValue: (v: unknown) => !!v && typeof v === "object" && "value" in (v as object) && "get" in (v as object),
    withDelay: (_d: number, v: unknown) => v,
    withRepeat: (v: unknown) => v,
    withSequence: (...v: unknown[]) => v[v.length - 1],
    cancelAnimation: () => undefined,
    useReducedMotion: () => true,
    useDerivedValue: (fn: () => unknown) => ({ value: fn(), get: fn }),
    useAnimatedReaction: () => undefined,
    // The keyboard is always closed in tests.
    KeyboardState: { UNKNOWN: 0, OPENING: 1, OPEN: 2, CLOSING: 3, CLOSED: 4 },
    useAnimatedKeyboard: () => ({ height: { value: 0, get: () => 0 }, state: { value: 4, get: () => 4 } }),
    interpolate: (x: number) => x,
    interpolateColor: (_v: number, _i: number[], o: string[]) => o[0],
    useAnimatedScrollHandler: () => () => undefined,
    FadeInRight: anim(),
    Extrapolation: { CLAMP: "clamp" },
    FadeIn: anim(),
    FadeOut: anim(),
    FadeInDown: anim(),
    FadeOutDown: anim(),
    FadeInUp: anim(),
    FadeOutUp: anim(),
    ZoomIn: anim(),
    ZoomOut: anim(),
    LinearTransition: anim(),
  };
});
jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

jest.mock("expo-secure-store", () => {
  const m = new Map<string, string>();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 1,
    getItemAsync: jest.fn(async (k: string) => m.get(k) ?? null),
    setItemAsync: jest.fn(async (k: string, v: string) => void m.set(k, v)),
    deleteItemAsync: jest.fn(async (k: string) => void m.delete(k)),
  };
});

// The photo picker (admin signature upload): picks a small PNG unless a test says otherwise.
jest.mock("expo-image-picker", () => ({
  CameraType: { front: "front", back: "back" },
  launchCameraAsync: jest.fn(async () => ({ canceled: false, assets: [{ uri: "file:///me.jpg", base64: "/9j/4AAQSkZJRg==", mimeType: "image/jpeg", width: 800, height: 800 }] })),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: false, assets: [{ uri: "file:///sig.png", base64: "iVBORw0KGgo=", mimeType: "image/png", width: 300, height: 100 }] })),
  // The lecture video picker's full-quality settings (src/admin/lecture-upload.ts).
  UIImagePickerControllerQualityType: { High: 0, Medium: 1, Low: 2 },
  VideoExportPreset: { Passthrough: 0 },
  UIImagePickerPreferredAssetRepresentationMode: { Automatic: "automatic", Compatible: "compatible", Current: "current" },
}));

// Fingerprint and face: a phone with a fingerprint set up that always matches (tests switch it per case).
jest.mock("expo-local-authentication", () => ({
  AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
  hasHardwareAsync: jest.fn(async () => true),
  isEnrolledAsync: jest.fn(async () => true),
  supportedAuthenticationTypesAsync: jest.fn(async () => [1]),
  authenticateAsync: jest.fn(async () => ({ success: true })),
}));

jest.mock("expo-haptics", () => ({
  selectionAsync: jest.fn(async () => undefined),
  impactAsync: jest.fn(async () => undefined),
  notificationAsync: jest.fn(async () => undefined),
  performAndroidHapticsAsync: jest.fn(async () => undefined),
  ImpactFeedbackStyle: { Light: "light", Medium: "medium", Heavy: "heavy", Soft: "soft", Rigid: "rigid" },
  AndroidHaptics: { Confirm: "confirm", Reject: "reject", Clock_Tick: "clock-tick", Context_Click: "context-click", Virtual_Key: "virtual-key", Long_Press: "long-press" },
  NotificationFeedbackType: { Success: "success", Warning: "warning", Error: "error" },
}));

jest.mock("expo-crypto", () => {
  let n = 0;
  return {
    CryptoDigestAlgorithm: { SHA256: "SHA-256" },
    digestStringAsync: jest.fn(async (_a: string, text: string) => `h(${text})`),
    randomUUID: jest.fn(() => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`),
  };
});

jest.mock("expo-notifications", () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: "ExponentPushToken[test]" })),
  setNotificationChannelAsync: jest.fn(async () => undefined),
  scheduleNotificationAsync: jest.fn(async () => "id"),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  getLastNotificationResponseAsync: jest.fn(async () => null),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DAILY: "daily" },
}));

jest.mock("expo-screen-capture", () => ({
  preventScreenCaptureAsync: jest.fn(async () => undefined),
  allowScreenCaptureAsync: jest.fn(async () => undefined),
  addScreenshotListener: jest.fn(() => ({ remove: jest.fn() })),
}));

jest.mock("expo-screen-orientation", () => ({
  lockAsync: jest.fn(async () => undefined),
  OrientationLock: { DEFAULT: 0, PORTRAIT_UP: 3, LANDSCAPE: 5 },
}));

jest.mock("expo-video", () => {
  const React = require("react");
  const { View } = require("react-native");
  return {
    useVideoPlayer: jest.fn(() => ({ play: jest.fn(), pause: jest.fn(), currentTime: 0, duration: 0, playing: false, addListener: jest.fn(() => ({ remove: jest.fn() })), replace: jest.fn() })),
    VideoView: (props: object) => React.createElement(View, { ...props, testID: "video-view" }),
  };
});

jest.mock("expo-router", () => {
  const push = jest.fn();
  const replace = jest.fn();
  const back = jest.fn();
  return {
    router: { push, replace, back, navigate: jest.fn(), canGoBack: jest.fn(() => true), dismissTo: jest.fn() },
    useRouter: () => ({ push, replace, back }),
    useLocalSearchParams: jest.fn(() => ({})),
    useSegments: jest.fn(() => []),
    usePathname: jest.fn(() => "/"),
    useNavigation: jest.fn(() => ({ setOptions: jest.fn(), addListener: jest.fn(() => jest.fn()) })),
    useFocusEffect: jest.fn(),
    useIsFocused: jest.fn(() => true),
    Stack: { Screen: () => null },
    Redirect: () => null,
    Link: ({ children }: { children: unknown }) => children,
  };
});

jest.mock("expo-file-system", () => {
  class File {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = parts.map((p) => (typeof p === "string" ? p : "cache")).join("/");
    }
    get exists() {
      return false;
    }
    delete() {}
    static downloadFileAsync = jest.fn(async () => new File("cache", "downloaded.pdf"));
    static pickFileAsync = jest.fn(async () => ({ canceled: true }));
  }
  return { File, Paths: { cache: "cache", document: "document" }, UploadTask: jest.fn(), UploadType: { BINARY_CONTENT: 0, MULTIPART: 1 } };
});

jest.mock("expo-audio", () => ({
  RecordingPresets: { HIGH_QUALITY: {} },
  requestRecordingPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
  getRecordingPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
  setAudioModeAsync: jest.fn(async () => undefined),
  createAudioPlayer: jest.fn(() => ({ play: jest.fn(), seekTo: jest.fn(async () => undefined) })),
  useAudioRecorder: jest.fn(() => ({ prepareToRecordAsync: jest.fn(async () => undefined), record: jest.fn(), stop: jest.fn(async () => undefined), uri: "file:///cache/recording.m4a" })),
  useAudioRecorderState: jest.fn(() => ({ isRecording: false, durationMillis: 0, canRecord: true })),
  useAudioPlayer: jest.fn(() => ({ play: jest.fn(), pause: jest.fn(), seekTo: jest.fn() })),
  useAudioPlayerStatus: jest.fn(() => ({ playing: false, duration: 0 })),
}));

// The attendance scanner: a camera that has permission; tests read a code by calling the last onBarcodeScanned.
jest.mock("expo-camera", () => {
  const React = require("react");
  const { View } = require("react-native");
  const g = globalThis as unknown as { __camera?: { onBarcodeScanned?: (r: { data: string }) => void } };
  return {
    useCameraPermissions: jest.fn(() => [{ granted: true, canAskAgain: true, status: "granted" }, jest.fn(async () => ({ granted: true }))]),
    Camera: {
      getCameraPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true, status: "granted" })),
      requestCameraPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true, status: "granted" })),
    },
    CameraView: (props: { onBarcodeScanned?: (r: { data: string }) => void }) => {
      g.__camera = { onBarcodeScanned: props.onBarcodeScanned };
      return React.createElement(View, { testID: "camera-view" });
    },
  };
});
jest.mock("expo-keep-awake", () => ({ useKeepAwake: jest.fn(), activateKeepAwakeAsync: jest.fn(async () => undefined), deactivateKeepAwake: jest.fn(async () => undefined) }));
jest.mock("expo-brightness", () => ({ getBrightnessAsync: jest.fn(async () => 0.5), setBrightnessAsync: jest.fn(async () => undefined), restoreSystemBrightnessAsync: jest.fn(async () => undefined), isAvailableAsync: jest.fn(async () => true) }));

// Every test runs as a phone on India time, whatever the machine's own zone. A test that checks a
// phone abroad sets its own offset (see __tests__/india-time.test.tsx).
beforeEach(() => {
  (require("@/clinic/logic") as typeof import("@/clinic/logic")).setPhoneOffsetForTest(330);
});

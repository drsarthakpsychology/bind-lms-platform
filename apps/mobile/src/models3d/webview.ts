import * as React from "react";
import type { StyleProp, ViewStyle } from "react-native";

/** The parts of react-native-webview this app uses. */
export type WebViewHandle = { injectJavaScript: (js: string) => void };
export type WebViewProps = {
  ref?: React.Ref<WebViewHandle>;
  source: { html: string; baseUrl?: string };
  originWhitelist?: string[];
  onMessage?: (e: { nativeEvent: { data: string } }) => void;
  onError?: () => void;
  onRenderProcessGone?: () => void;
  onContentProcessDidTerminate?: () => void;
  onLoadEnd?: () => void;
  onShouldStartLoadWithRequest?: (r: { url: string }) => boolean;
  javaScriptEnabled?: boolean;
  domStorageEnabled?: boolean;
  allowFileAccess?: boolean;
  setSupportMultipleWindows?: boolean;
  nestedScrollEnabled?: boolean;
  scrollEnabled?: boolean;
  overScrollMode?: "never";
  bounces?: boolean;
  textZoom?: number;
  androidLayerType?: "hardware";
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

let found: React.ComponentType<WebViewProps> | null | undefined;

/** The web view, or null in a build that does not carry it: the picture is shown then. Looked up once. */
export function webView(): React.ComponentType<WebViewProps> | null {
  if (found === undefined) found = look();
  return found;
}
function look(): React.ComponentType<WebViewProps> | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- older builds do not have this native part
    return (require("react-native-webview") as { WebView?: React.ComponentType<WebViewProps> }).WebView ?? null;
  } catch {
    return null;
  }
}

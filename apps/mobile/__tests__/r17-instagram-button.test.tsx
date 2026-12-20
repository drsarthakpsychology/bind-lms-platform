/** "Add to Instagram Story" on the share panel: only on Android builds that have the story-share module, with Instagram on the phone. */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";
import { Platform } from "react-native";

import { achievements } from "@/api/mock/fixtures";
import { SharePanel } from "@/share/panel";
import * as StoryShare from "../modules/story-share/src";
import { render } from "./utils";

jest.mock("../modules/story-share/src", () => ({
  canHandToInstagram: jest.fn(() => false),
  hasInstagram: jest.fn(async () => false),
  shareToInstagram: jest.fn(async () => "missing"),
}));
jest.mock("expo-file-system/legacy", () => ({ getContentUriAsync: jest.fn(async (u: string) => `content://app.files/${u.split("/").pop()}`) }));
jest.mock("expo-sharing", () => ({ isAvailableAsync: jest.fn(async () => true), shareAsync: jest.fn(async () => undefined) }));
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
    async write() {}
  }
  return { File, Paths: { cache: "cache", document: "document" } };
});
// The test renderer has no native drawing: the card's image is stood in for.
jest.mock("@/share/card", () => {
  const R = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return {
    ShareCardSvg: R.forwardRef(function Card(p: { testID?: string }, ref: React.Ref<unknown>) {
      R.useImperativeHandle(ref, () => ({ toDataURL: (cb: (b: string) => void) => cb("iVBORw0KGgo".padEnd(200, "A")) }));
      return R.createElement(View, { testID: p.testID });
    }),
  };
});

const cert = achievements.earned.find((x) => x.type === "certificate")!;
const os = Platform.OS;
const setOs = (v: string) => Object.defineProperty(Platform, "OS", { configurable: true, get: () => v });
afterEach(() => setOs(os));

it("hidden on older builds (no story-share module)", async () => {
  setOs("android");
  await render(<SharePanel c={cert} name="Ananya Mehta" testID="p" />);
  expect(screen.getByTestId("p-image")).toBeTruthy();
  expect(screen.queryByTestId("p-instagram")).toBeNull();
});

it("shown on Android with the module and Instagram; hands Instagram the Story image", async () => {
  setOs("android");
  (StoryShare.canHandToInstagram as jest.Mock).mockReturnValue(true);
  (StoryShare.hasInstagram as jest.Mock).mockResolvedValue(true);
  (StoryShare.shareToInstagram as jest.Mock).mockResolvedValueOnce("story");
  await render(<SharePanel c={cert} name="Ananya Mehta" testID="p" />);
  await waitFor(() => expect(screen.getByTestId("p-instagram")).toBeTruthy());
  await fireEvent.press(screen.getByTestId("p-instagram"));
  await waitFor(() => expect(StoryShare.shareToInstagram).toHaveBeenCalledWith("content://app.files/vibha-VIBHA-C2-0123-M1-story.png", null));
});

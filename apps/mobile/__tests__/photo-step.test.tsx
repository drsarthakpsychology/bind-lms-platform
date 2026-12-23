import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { Camera } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { usePathname } from "expo-router";
import * as React from "react";
import { AppState } from "react-native";

import type { Me } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { api, session } from "@/auth";
import { toPicked } from "@/screens/photo/pick";
import { PhotoStep, photoWaits, usePhotoStep } from "@/screens/photo/step";
import { render } from "./utils";

const cam = Camera as unknown as { getCameraPermissionsAsync: jest.Mock; requestCameraPermissionsAsync: jest.Mock };
const path = usePathname as jest.Mock;
const me = { id: "u1", role: "student", name: "Asha Rao", photoAsk: "first", access: { lecturesOnly: false } } as unknown as Me;

function Host({ who = me }: { who?: Me }) {
  const p = usePhotoStep(true, who);
  return p.show ? <PhotoStep me={who} onLater={p.later} /> : null;
}

let put: jest.SpyInstance;
let post: jest.SpyInstance;
let refresh: jest.SpyInstance;
let app: jest.SpyInstance;
beforeEach(async () => {
  await AsyncStorage.clear();
  put = jest.spyOn(api, "put").mockResolvedValue({ version: "v2" } as never);
  post = jest.spyOn(api, "post").mockResolvedValue({ ok: true } as never);
  refresh = jest.spyOn(session, "refreshMe").mockResolvedValue(null);
  app = jest.spyOn(AppState, "addEventListener").mockImplementation(() => ({ remove: jest.fn() }) as unknown as ReturnType<typeof AppState.addEventListener>);
  cam.getCameraPermissionsAsync.mockReset().mockResolvedValue({ granted: true, canAskAgain: true, status: "granted" });
  path.mockReturnValue("/home");
  (ImagePicker.launchCameraAsync as jest.Mock).mockClear();
  (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({ canceled: false, assets: [{ uri: "file:///me.jpg", base64: "/9j/4AAQSkZJRg==", width: 800, height: 800 }] });
});
afterEach(() => {
  for (const s of [put, post, refresh, app]) s.mockRestore();
});

describe("the photo step", () => {
  it("choose, see it, save: the photo goes to the student's own address", async () => {
    await render(<Host />);
    await fireEvent.press(await screen.findByTestId("photo-choose"));
    await fireEvent.press(await screen.findByTestId("photo-save"));
    await waitFor(() => expect(put).toHaveBeenCalledWith("/people/u1/photo", { image: "/9j/4AAQSkZJRg==" }, expect.anything()));
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });

  it("is not shown when nothing is asked", async () => {
    await render(<Host who={{ ...me, photoAsk: null }} />);
    await act(async () => undefined);
    expect(screen.queryByTestId("photo-step")).toBeNull();
  });

  it("carry on for today appears only after a real failure, holds for the day, and tells the server", async () => {
    put.mockRejectedValue(new ApiFailure("network", "offline"));
    await render(<Host />);
    await fireEvent.press(await screen.findByTestId("photo-choose"));
    expect(screen.queryByTestId("photo-later")).toBeNull();
    await fireEvent.press(await screen.findByTestId("photo-save"));
    await fireEvent.press(await screen.findByTestId("photo-later"));
    await waitFor(() => expect(screen.queryByTestId("photo-step")).toBeNull());
    await waitFor(() => expect(post).toHaveBeenCalledWith("/me/photo/later", {}));
  });

  it("a bad picture is not a failure: choose again, no way round", async () => {
    put.mockRejectedValue(new ApiFailure("bad_request", "That photo is too small. Choose a bigger one.", 400));
    await render(<Host />);
    await fireEvent.press(await screen.findByTestId("photo-choose"));
    await fireEvent.press(await screen.findByTestId("photo-save"));
    expect(await screen.findByText("That photo is too small. Choose a bigger one.")).toBeTruthy();
    expect(screen.queryByTestId("photo-later")).toBeNull();
    expect(screen.getByTestId("photo-choose")).toBeTruthy();
  });

  it("the camera: why first, and a photo from the phone instead", async () => {
    cam.getCameraPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true, status: "undetermined" });
    await render(<Host />);
    await fireEvent.press(await screen.findByTestId("photo-take"));
    expect(await screen.findByTestId("ask-camera-go")).toBeTruthy();
    expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("ask-camera-other"));
    expect(await screen.findByTestId("photo-save")).toBeTruthy();
  });

  it("never covers scanning in or a timed exam, nor work already open; the next screen asks", () => {
    expect(photoWaits("/clinic/scan", null)).toBe(true);
    expect(photoWaits("/prep/mock/full", null)).toBe(true);
    expect(photoWaits("/prep/mock/result/1", null)).toBe(false);
    expect(photoWaits("/assignment/l1", "/assignment/l1")).toBe(true);
    expect(photoWaits("/assignment/l1", "/home")).toBe(false);
    expect(photoWaits("/home", "/home")).toBe(false);
  });

  it("sign out and help are always there", async () => {
    await render(<Host />);
    for (const id of ["photo-sign-out", "photo-help", "photo-scan"]) expect(await screen.findByTestId(id)).toBeTruthy();
  });
});

it("refuses a picked photo that is tiny or could not be read", () => {
  expect(toPicked(undefined)).toHaveProperty("error");
  expect(toPicked({ uri: "x", base64: "abcd", width: 90, height: 900 })).toHaveProperty("error");
  expect(toPicked({ uri: "x", base64: "abcd", width: 900, height: 900 })).toEqual({ uri: "x", base64: "abcd" });
});

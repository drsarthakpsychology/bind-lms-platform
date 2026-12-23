import * as ImagePicker from "expo-image-picker";

import { base64Bytes } from "@/admin/signature-pick";

/**
 * A profile photo from the phone's camera or photos, cut to a square in the
 * phone's own crop screen (round where the phone can). The photo picker needs
 * no permission; the camera is asked for before this is called.
 */
export const PHOTO_MAX_BYTES = 3 * 1024 * 1024;

export type Picked = { uri: string; base64: string } | { error: string } | null;

const OPTIONS = { mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], shape: "oval", quality: 0.5, base64: true, exif: false } as const satisfies { [k: string]: unknown };

export function toPicked(asset: { uri: string; base64?: string | null; width?: number; height?: number } | undefined): Picked {
  if (!asset?.base64) return { error: "That photo could not be opened. Try another one." };
  if (asset.width && asset.height && Math.min(asset.width, asset.height) < 200) return { error: "That photo is too small. Choose a bigger one." };
  if (base64Bytes(asset.base64) > PHOTO_MAX_BYTES) return { error: "That photo is too large. Crop it closer to your face." };
  return { uri: asset.uri, base64: asset.base64 };
}

/** Null when the person backs out. */
export async function pickPhoto(from: "camera" | "library"): Promise<Picked> {
  try {
    const options = { ...OPTIONS, mediaTypes: ["images"], aspect: [1, 1] } as ImagePicker.ImagePickerOptions;
    const r = from === "camera" ? await ImagePicker.launchCameraAsync({ ...options, cameraType: ImagePicker.CameraType.front }) : await ImagePicker.launchImageLibraryAsync(options);
    return r.canceled ? null : toPicked(r.assets?.[0]);
  } catch {
    return { error: from === "camera" ? "The camera did not open. Choose a photo instead." : "Your photos did not open. Try again." };
  }
}

import { requireOptionalNativeModule } from "expo";

type Native = {
  hasInstagram(): Promise<boolean>;
  shareToInstagram(contentUri: string, appId: string | null): Promise<"story" | "instagram" | "missing">;
};

/** Android only (android/ in this folder), from the build that added it. Missing on iPhone, older builds, the web build and tests. */
const native = requireOptionalNativeModule<Native>("StoryShare");

/** True when this build can hand an image to Instagram directly. */
export function canHandToInstagram(): boolean {
  return !!native;
}

/** Instagram is on the phone. False where the build cannot tell. Never throws. */
export async function hasInstagram(): Promise<boolean> {
  if (!native) return false;
  return native.hasInstagram().catch(() => false);
}

/**
 * Opens Instagram with the image: its Story editor when a Facebook app id is
 * given, otherwise Instagram's own Story, Feed or Chats choice. "missing" when
 * Instagram is not there or nothing opened. Never throws.
 */
export async function shareToInstagram(contentUri: string, appId: string | null): Promise<"story" | "instagram" | "missing"> {
  if (!native) return "missing";
  return native.shareToInstagram(contentUri, appId).catch(() => "missing" as const);
}

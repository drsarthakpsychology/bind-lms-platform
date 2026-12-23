import { Camera, Images } from "lucide-react-native";
import * as React from "react";
import { Image, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { reasonOf, ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { Button, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { permissions } from "@/lib/permissions";
import { Enter } from "@/motion";
import { photoSaved } from "@/person/photos";
import { PermissionAsk } from "@/screens/permission-ask";
import { fixed, space, useTheme } from "@/theme";
import { pickPhoto } from "./pick";

const TIPS = ["Just the face, looking at the camera", "Light on the face, not behind it", "No sunglasses, mask or filter"];

/** Take or choose a photo, see it in the circle, save. The student's own step, Me, and the admin all use it. */
export function PhotoEditor({ userId, onSaved, onFailed }: { userId: string; onSaved: () => void; /** A real failure (weak internet or our side), not a bad picture. */ onFailed?: () => void }) {
  const c = useTheme();
  const [shot, setShot] = React.useState<{ uri: string; base64: string } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [asking, setAsking] = React.useState(false);

  const pick = async (from: "camera" | "library") => {
    setError(null);
    const r = await pickPhoto(from);
    if (!r) return;
    if ("error" in r) return setError(r.error);
    setFailed(false);
    setShot(r);
  };
  const take = async () => {
    if ((await permissions.read("camera")) === "granted") return pick("camera");
    setAsking(true);
  };
  const save = async () => {
    if (!shot) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api.put<{ version: string }>(`/people/${encodeURIComponent(userId)}/photo`, { image: shot.base64 }, { timeoutMs: 60_000 });
      haptic.success();
      photoSaved(userId, r.version);
      onSaved();
    } catch (e) {
      haptic.warn();
      const picture = e instanceof ApiFailure && (e.code === "bad_request" || e.code === "too_large");
      setError(picture ? e.message : reasonOf(e));
      setFailed(!picture);
      if (picture) setShot(null);
      else onFailed?.();
    } finally {
      setBusy(false);
    }
  };

  const line = error ? (
    <T v="small" tone="danger" accessibilityLiveRegion="polite" testID="photo-error">
      {error}
    </T>
  ) : null;
  return (
    <View style={{ gap: space[4] }} testID="photo-editor">
      {shot ? (
        <>
          <Enter kind="pop" style={{ alignItems: "center" }}>
            <Image source={{ uri: shot.uri }} accessibilityLabel="Your photo" style={{ width: 200, height: 200, borderRadius: 100, borderWidth: 2, borderColor: c.ink }} />
          </Enter>
          {line}
          <Button label={failed ? "Try again" : "Save photo"} busy={busy} onPress={() => save()} testID="photo-save" />
          <Button kind="quiet" label="Use a different photo" disabled={busy} onPress={() => setShot(null)} testID="photo-other" />
        </>
      ) : (
        <>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[4] }}>
            {/* What a good one looks like. */}
            <Svg width={92} height={92} viewBox="0 0 96 96" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Circle cx={48} cy={48} r={46} fill={fixed.lime} stroke={c.ink} strokeWidth={2} />
              <Path d="M17 82c4-16 16-23 31-23s27 7 31 23A46 46 0 0 1 17 82Z" fill={fixed.blue} stroke={c.ink} strokeWidth={2} />
              <Circle cx={48} cy={40} r={19} fill={fixed.white} stroke={c.ink} strokeWidth={2} />
              <Path d="M41 38v2M55 38v2M41 47c4 4 10 4 14 0" fill="none" stroke={fixed.ink} strokeWidth={2.5} strokeLinecap="round" />
            </Svg>
            <View style={{ flex: 1, gap: space[1] }}>
              {TIPS.map((t) => (
                <T key={t} v="small">
                  {t}
                </T>
              ))}
            </View>
          </View>
          {line}
          <Button label="Take a photo" icon={<Camera size={20} color={c.onPrimary} />} onPress={() => take()} testID="photo-take" />
          <Button kind="quiet" label="Choose a photo" icon={<Images size={20} color={c.ink} />} onPress={() => void pick("library")} testID="photo-choose" />
        </>
      )}
      <PermissionAsk
        kind="camera"
        open={asking}
        onClose={() => setAsking(false)}
        onAllowed={() => {
          setAsking(false);
          void pick("camera");
        }}
        why="To take your profile photo, and later to scan the attendance code."
        ifNo="If you say no, you can still choose a photo you already have."
        other={{
          label: "Choose a photo instead",
          onPress: () => {
            setAsking(false);
            void pick("library");
          },
        }}
      />
    </View>
  );
}

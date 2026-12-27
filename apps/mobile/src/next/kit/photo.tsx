import * as ImagePicker from "expo-image-picker";
import * as React from "react";
import { Image, View } from "react-native";

import { messageOf } from "@/api/errors";
import { openPhoneSettings } from "@/lib/permissions";
import { Button, Quiet } from "./button";
import { lifted, Row } from "./card";
import { Icon } from "./icon";
import { useLook, useRoom } from "./look";
import { Panel } from "./panel";
import { T } from "./text";
import { gutter, radius } from "./tokens";
import { Press } from "./touch";

export type Picked = { uri: string; base64: string | null; mimeType: string; width: number; height: number };
/**
 * A photo or a picture. Our own panel comes first and says why; only then the phone asks. `camera` for a photo of
 * now, `wide` for a signature.
 */
export function PhotoPicker({ label, why, value, onPick, onRemove, camera = true, wide, page, testID = "photo" }: { label: string; why: string; value?: string | null; onPick: (p: Picked) => unknown; onRemove?: () => void; camera?: boolean; wide?: boolean; /** A whole page of paper: never cut, and sharp enough to read. */ page?: boolean; testID?: string }) {
  const l = useLook();
  const { c } = l;
  const room = useRoom();
  const [open, setOpen] = React.useState(false);
  const [fault, setFault] = React.useState<string | null>(null);
  const [blocked, setBlocked] = React.useState(false);
  const take = async (from: "camera" | "photos") => {
    setFault(null);
    setBlocked(false);
    try {
      if (from === "camera") {
        const p = await ImagePicker.requestCameraPermissionsAsync();
        if (!p.granted) {
          setBlocked(!p.canAskAgain);
          setFault("The camera is not allowed yet.");
          return;
        }
      }
      const o: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: page ? 0.92 : 0.8, base64: true, allowsEditing: !wide && !page, aspect: wide || page ? undefined : [1, 1] };
      const r = from === "camera" ? await ImagePicker.launchCameraAsync(o) : await ImagePicker.launchImageLibraryAsync(o);
      const a = r.canceled ? null : r.assets[0];
      if (!a) return;
      await onPick({ uri: a.uri, base64: a.base64 ?? null, mimeType: a.mimeType ?? "image/jpeg", width: a.width, height: a.height });
      setOpen(false);
    } catch (e) {
      setFault(messageOf(e));
    }
  };
  const w = wide ? Math.min(room, 320) : 96;
  return (
    <>
      <View style={[{ borderRadius: radius, backgroundColor: c.card }, lifted(l)]}>
        <Press onPress={() => setOpen(true)} label={value ? `Change: ${label}` : label} testID={testID} style={{ flexDirection: wide ? "column" : "row", alignItems: wide ? "flex-start" : "center", gap: 14, padding: gutter }}>
          {value ? (
            <Image source={{ uri: value }} resizeMode={wide || page ? "contain" : "cover"} style={{ width: wide ? w - 2 * gutter : w, height: wide ? 90 : page ? w * 1.41 : w, borderRadius: radius, backgroundColor: wide ? "#ffffff" : c.rest }} />
          ) : (
            <View style={{ width: 52, height: 52, borderRadius: radius, backgroundColor: c.tint, alignItems: "center", justifyContent: "center" }}>
              <Icon name="photo" tone="word" />
            </View>
          )}
          <View style={wide ? null : { flex: 1 }}>
            <T v="bold">{label}</T>
            <T v="small">{value ? "Press to change it" : "Choose a picture"}</T>
          </View>
        </Press>
      </View>
      <Panel open={open} onClose={() => setOpen(false)} title={label}>
        <T style={{ marginBottom: 6 }}>{why}</T>
        {camera ? <Row icon="camera" title="Take a photo now" onPress={() => void take("camera")} testID={`${testID}-camera`} /> : null}
        <Row icon="photo" title="Choose from this phone" onPress={() => void take("photos")} testID={`${testID}-library`} />
        {value && onRemove ? (
          <Quiet
            icon="trash"
            tone="problem"
            onPress={() => {
              onRemove();
              setOpen(false);
            }}
          >
            Remove it
          </Quiet>
        ) : null}
        {fault ? (
          <T tone="problem" accessibilityLiveRegion="polite">
            {fault}
          </T>
        ) : null}
        {blocked ? <Button onPress={openPhoneSettings}>Open the phone’s settings</Button> : null}
      </Panel>
    </>
  );
}

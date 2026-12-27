import * as React from "react";
import { Image, View } from "react-native";

import type { Me } from "@/api/contract";
import { ApiFailure, reasonOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { api, session } from "@/auth";
import { haptic } from "@/lib/haptics";
import { permissions } from "@/lib/permissions";
import { Button, Icon, Notice, Pop, Quiet, T, useLook } from "@/next/kit";
import { pickPhoto } from "@/screens/photo/pick";
import { AskPanel, usePhotosAsk } from "./ask";
import { Aside } from "./aside";
import { FormPage } from "./moment";

/** The square that waits for a face: a good photo shows head and shoulders, looking at you. */
function Frame({ uri }: { uri: string | null }) {
  const l = useLook();
  const { c } = l;
  const size = Math.min(230, l.width * 0.56, l.height * 0.3);
  const corner = (at: object) => <View style={[{ position: "absolute", width: 34, height: 34, borderColor: c.word }, at]} />;
  return (
    <View style={{ alignSelf: "center", width: size, height: size, padding: 12 }}>
      {corner({ left: 0, top: 0, borderLeftWidth: 4, borderTopWidth: 4, borderTopLeftRadius: 8 })}
      {corner({ right: 0, top: 0, borderRightWidth: 4, borderTopWidth: 4, borderTopRightRadius: 8 })}
      {corner({ left: 0, bottom: 0, borderLeftWidth: 4, borderBottomWidth: 4, borderBottomLeftRadius: 8 })}
      {corner({ right: 0, bottom: 0, borderRightWidth: 4, borderBottomWidth: 4, borderBottomRightRadius: 8 })}
      <Pop on={uri ?? "none"} kind="grow" style={{ flex: 1 }}>
        {uri ? (
          <Image source={{ uri }} accessibilityLabel="Your photo" style={{ flex: 1, borderRadius: 8 }} />
        ) : (
          <View style={{ flex: 1, borderRadius: 8, backgroundColor: c.tint, alignItems: "center", justifyContent: "flex-end", overflow: "hidden" }} accessible accessibilityLabel="Head and shoulders, looking at the camera">
            <View style={{ width: size * 0.3, height: size * 0.34, borderRadius: size * 0.15, backgroundColor: c.word, marginBottom: 6 }} />
            <View style={{ width: size * 0.62, height: size * 0.24, borderTopLeftRadius: size * 0.2, borderTopRightRadius: size * 0.2, backgroundColor: c.word }} />
          </View>
        )}
      </Pop>
    </View>
  );
}

/** The photo step: over the app until the photo is in. A failed upload never keeps anybody out for the day. */
export function PhotoStep({ me, onLater, first = null }: { me: Me; onLater: () => Promise<void>; /** The preview's photo. */ first?: string | null }) {
  const [shot, setShot] = React.useState<{ uri: string; base64: string } | null>(first ? { uri: first, base64: "" } : null);
  const [fault, setFault] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [asking, setAsking] = React.useState(false);
  const photos = usePhotosAsk();
  const again = me.photoAsk === "clearer";
  const pick = async (from: "camera" | "library") => {
    setFault(null);
    const r = await pickPhoto(from);
    if (!r) return;
    if ("error" in r) return setFault(r.error);
    setFailed(false);
    setShot(r);
  };
  const take = async () => {
    const s = await permissions.read("camera");
    if (s === "granted" || s === "unavailable") return pick("camera");
    setAsking(true);
  };
  const save = async () => {
    if (!shot) return false;
    setFault(null);
    try {
      await api.put(`/people/${encodeURIComponent(me.id)}/photo`, { image: shot.base64 }, { timeoutMs: 60_000 });
    } catch (e) {
      haptic.warn();
      const picture = e instanceof ApiFailure && (e.code === "bad_request" || e.code === "too_large");
      setFault(picture ? e.message : reasonOf(e));
      if (picture) setShot(null);
      else setFailed(true);
      return false;
    }
    // Off at once; the server's own answer follows.
    session.store.set({ me: { ...me, photoAsk: null } });
    void session.refreshMe().then(() => queryClient.invalidateQueries());
    return true;
  };
  return (
    <FormPage testID="photo-step" title={shot ? "Is it a good one?" : again ? "We need a clearer photo" : "Now your face"} lead={shot ? undefined : again ? "Your last one was hard to make out." : "So your teachers and your OPD team know you. Nobody else sees it."} foot={shot ? undefined : <Aside />}>
      <Frame uri={shot?.uri ?? null} />
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
      {shot ? (
        <>
          <Button onPress={save} done="Saved" testID="photo-save">
            {failed ? "Try again" : "Use this photo"}
          </Button>
          <Quiet icon="refresh" onPress={() => setShot(null)}>
            Take another
          </Quiet>
          {failed ? (
            <Quiet onPress={() => void onLater()} testID="photo-later">
              Go on, add it tomorrow
            </Quiet>
          ) : null}
        </>
      ) : (
        <>
          <View style={{ flexDirection: "row", gap: 9, alignSelf: "center", alignItems: "center" }}>
            <Icon name="sun" tone="word" />
            <T style={{ flexShrink: 1 }}>Light on your face, no sunglasses or mask</T>
          </View>
          <Button icon="camera" onPress={() => void take()} testID="photo-take">
            Take a photo
          </Button>
          <Quiet icon="photo" onPress={() => photos.ask(() => void pick("library"))} testID="photo-choose">
            Choose from this phone
          </Quiet>
        </>
      )}
      <AskPanel
        kind="camera"
        open={asking}
        onClose={() => setAsking(false)}
        why="For your photo now, and later to scan the code at a session."
        ifNo="If you say no, choose a photo you already have."
        other={{ word: "Choose a photo instead", icon: "photo", run: () => (setAsking(false), setTimeout(() => void pick("library"), 320)) }}
        onYes={() => {
          setAsking(false);
          setTimeout(() => void pick("camera"), 320);
        }}
      />
      {photos.sheet}
    </FormPage>
  );
}

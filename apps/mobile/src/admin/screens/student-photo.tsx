import * as React from "react";
import { View } from "react-native";

import { reasonOf } from "@/api/errors";
import { api } from "@/auth";
import { Button, Sheet, toast } from "@/ds";
import { Press } from "@/motion";
import { PersonPhoto, usePhotoVersion } from "@/person/photos";
import { PhotoEditor } from "@/screens/photo/editor";
import { space } from "@/theme";

/** Admin: a student's photo. A tap adds or changes it, or asks them for a clearer one. */
export function StudentPhoto({ id, name, canWrite }: { id: string; name: string; canWrite: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const has = usePhotoVersion(id) !== null;
  const photo = <PersonPhoto id={id} name={name} size={72} />;
  if (!canWrite) return photo;
  const again = async () => {
    setBusy(true);
    try {
      await api.post(`/admin/people/${encodeURIComponent(id)}/photo-again`, {});
      setOpen(false);
      toast.show("They are asked for a new photo at their next visit");
    } catch (e) {
      toast.show(reasonOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ alignItems: "flex-start" }}>
      <Press testID="student-photo" accessibilityRole="button" accessibilityLabel={`${has ? "Change" : "Add"} photo of ${name}`} onPress={() => setOpen(true)} scale={0.96}>
        {photo}
      </Press>
      <Sheet open={open} onClose={() => setOpen(false)} title={`Photo of ${name}`} testID="student-photo-sheet">
        {open ? (
          <View style={{ gap: space[4] }}>
            {has ? <Button kind="quiet" label="Ask for a clearer photo" busy={busy} onPress={() => again()} testID="student-photo-again" /> : null}
            <PhotoEditor userId={id} onSaved={() => setOpen(false)} />
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}

import { Camera } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { Me } from "@/api/contract";
import { Sheet } from "@/ds";
import { Press } from "@/motion";
import { PersonPhoto } from "@/person/photos";
import { useTheme } from "@/theme";
import { PhotoEditor } from "./editor";

/** Me: your own photo. Students tap it to change it. */
export function MyPhoto({ me }: { me: Me | null | undefined }) {
  const c = useTheme();
  const [open, setOpen] = React.useState(false);
  const photo = <PersonPhoto id={me?.id} name={me?.name ?? me?.email} size={56} onField />;
  if (!me || me.role !== "student") return photo;
  return (
    <>
      <Press testID="my-photo" accessibilityRole="button" accessibilityLabel="Change your photo" onPress={() => setOpen(true)} scale={0.95} hitSlop={6}>
        {photo}
        <View style={{ position: "absolute", right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, backgroundColor: c.card, alignItems: "center", justifyContent: "center" }}>
          <Camera size={13} color={c.ink} />
        </View>
      </Press>
      <Sheet open={open} onClose={() => setOpen(false)} title="Your photo" testID="my-photo-sheet">
        {open ? <PhotoEditor userId={me.id} onSaved={() => setOpen(false)} /> : null}
      </Sheet>
    </>
  );
}

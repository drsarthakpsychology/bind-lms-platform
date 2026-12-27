import { useFocusEffect } from "expo-router";
import * as React from "react";

import { prefs } from "@/lib/storage";
import { T } from "@/next/kit";

export const OPD_MEANS = "OPD means outpatient department: people come to see the doctor and go home the same day.";
const KEY = "vibha.once.what-is-opd";
let told = false;
/** Tests: a phone that never opened an OPD page. */
export const forgetTold = (): void => void (told = false);

/** What the word means, on the first OPD page a student opens on this phone, and never again. Nothing flashes: it shows only once it is known to be new. */
export function WhatIsOpd() {
  const [show, setShow] = React.useState(false);
  useFocusEffect(
    React.useCallback(() => {
      let live = true;
      if (!told)
        void prefs.get(KEY).then(
          (v) => {
            if (!live || told) return;
            told = true;
            if (v) return;
            setShow(true);
            void prefs.set(KEY, "1").catch(() => undefined);
          },
          () => undefined,
        );
      return () => {
        live = false;
        setShow(false);
      };
    }, []),
  );
  return show ? (
    <T tone="soft" testID="what-is-opd">
      {OPD_MEANS}
    </T>
  ) : null;
}

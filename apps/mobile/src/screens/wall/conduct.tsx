import * as React from "react";
import { View } from "react-native";

import type { Conduct } from "@/api/contract";
import { Button, Sheet, T } from "@/ds";
import { config } from "@/lib/config";
import { openLink } from "@/lib/open";
import { space } from "@/theme";

/**
 * The posting rules before a student's first post in Doubts or on the wall
 * (the website's conduct-gate.tsx, the same words from the server).
 *
 *   const gate = useConductGate(q.data?.conduct);
 *   gate.check((agreed) => void send(agreed));   // agreed: send acceptConduct with the post
 *   {gate.sheet}
 *
 * I agree sends the post at once with `acceptConduct: true`; the server
 * stores it when it can. Until it is stored (the SQL not pasted) the server
 * keeps sending `accepted: false`, so the rules show before every post.
 * Not now closes the sheet and keeps what was typed. No `conduct` (an older
 * server, or an admin) means no rules step: the post goes straight away.
 */
export function useConductGate(conduct: Conduct | undefined) {
  const [open, setOpen] = React.useState(false);
  const next = React.useRef<((agreed: boolean) => void) | null>(null);

  const check = (go: (agreed: boolean) => void) => {
    if (!conduct || conduct.accepted) return go(false);
    next.current = go;
    setOpen(true);
  };

  const close = () => {
    next.current = null;
    setOpen(false);
  };

  const agree = () => {
    const go = next.current;
    close();
    go?.(true);
  };

  const sheet = conduct ? (
    <Sheet open={open} onClose={close} title={conduct.title} testID="conduct-sheet">
      <View style={{ gap: space[3] }}>
        <View style={{ gap: space[2] }} testID="conduct-rules">
          {conduct.rules.map((r, i) => (
            <T key={r} v="body">
              {`${i + 1}. ${r}`}
            </T>
          ))}
        </View>
        <Button kind="text" label="Read the full code of conduct" onPress={() => void openLink(`${config.site}${conduct.link.startsWith("/") ? conduct.link : `/${conduct.link}`}`)} testID="conduct-link" />
        <Button label="I agree" onPress={agree} testID="conduct-agree" />
        <Button kind="text" full label="Not now" onPress={close} testID="conduct-not-now" />
      </View>
    </Sheet>
  ) : null;

  return { check, sheet, open };
}

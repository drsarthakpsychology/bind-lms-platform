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
/**
 * The rules when the server's copy could not be fetched at the moment of
 * posting (no internet for a moment): the step is never skipped. The same
 * words as src/lib/wall/conduct-rules.ts on the website.
 */
export const FALLBACK_CONDUCT: Conduct = {
  accepted: false,
  title: "Before you post",
  rules: [
    "Be kind and respectful to everyone.",
    "Never share anything that could show who a real client, patient or other person is.",
    "No harassment, bullying, or remarks about anyone's gender, caste, religion, background or looks.",
    "Do not record, screenshot or pass on sessions or materials.",
    "No ads, selling or spam.",
    "Breaking these rules can lead to a warning, removal from posting, or more.",
  ],
  link: "/policies/code-of-conduct",
};

export function useConductGate(conduct: Conduct | undefined) {
  // The rules on show (the screen's, or ones fetched just now for this post).
  const [shown, setShown] = React.useState<Conduct | null>(null);
  const next = React.useRef<((agreed: boolean) => void) | null>(null);
  const open = shown !== null;

  /** `rules` overrides the screen's rules for this one post (fetched at the press). */
  const check = (go: (agreed: boolean) => void, rules: Conduct | undefined = conduct) => {
    if (!rules || rules.accepted) return go(false);
    next.current = go;
    setShown(rules);
  };

  const close = () => {
    next.current = null;
    setShown(null);
  };

  const agree = () => {
    const go = next.current;
    close();
    go?.(true);
  };

  const c = shown ?? conduct;
  const sheet = c ? (
    <Sheet open={open} onClose={close} title={c.title} testID="conduct-sheet">
      <View style={{ gap: space[3] }}>
        <View style={{ gap: space[2] }} testID="conduct-rules">
          {c.rules.map((r, i) => (
            <T key={r} v="body">
              {`${i + 1}. ${r}`}
            </T>
          ))}
        </View>
        <Button kind="text" label="Read the full code of conduct" onPress={() => void openLink(`${config.site}${c.link.startsWith("/") ? c.link : `/${c.link}`}`)} testID="conduct-link" />
        <Button label="I agree" onPress={agree} testID="conduct-agree" />
        <Button kind="text" full label="Not now" onPress={close} testID="conduct-not-now" />
      </View>
    </Sheet>
  ) : null;

  return { check, sheet, open };
}

import * as React from "react";
import { View } from "react-native";

import { haptic } from "@/lib/haptics";
import { ANSWER_WINDOW_MS, nextCheckAfter, shouldAsk } from "@/lecture/still";
import type { PlayerControl } from "@/lecture/stream";
import { Press, T, useLook } from "@/next/kit";
import { clock } from "@/lecture/stream";

/**
 * "Still watching?" at a random moment, every 12 to 20 minutes of real playing (the website's rule, src/lecture/still.ts).
 * No answer for a minute: the lecture pauses and goes back to where it asked, so minutes nobody watched do not count.
 */
export type Still = { asking: boolean; missed: number | null; yes: () => void; /** Every second of the player. True: this second may be saved. */ tick: (time: number, duration: number, playing: boolean) => boolean };

const goalOf = (soon: boolean): number => (soon ? 3 : nextCheckAfter(Math.random()));

export function useStillWatching(lessonId: string, control: React.RefObject<PlayerControl | null>, /** Only the preview: asks after 3 seconds, so it can be seen. */ soon = false): Still {
  const [state, setState] = React.useState<{ of: string; asking: boolean; missed: number | null }>({ of: lessonId, asking: false, missed: null });
  // A new lecture starts without a question.
  if (state.of !== lessonId) setState({ of: lessonId, asking: false, missed: null });
  const run = React.useRef({ played: 0, goal: 0, last: -1, askedAt: 0 });
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  React.useEffect(() => {
    run.current = { played: 0, goal: goalOf(soon), last: -1, askedAt: 0 };
    return stop;
    // A new lecture starts a new count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);
  const tick = React.useCallback(
    (time: number, duration: number, playing: boolean) => {
      const r = run.current;
      const step = time - r.last;
      r.last = time;
      if (timer.current) return false;
      // A jump along the line is not playing.
      if (playing && step > 0 && step <= 4) r.played += step;
      if (playing && shouldAsk(r.played, r.goal, time, duration)) {
        r.askedAt = time;
        haptic.warn();
        setState((s) => ({ ...s, asking: true, missed: null }));
        timer.current = setTimeout(() => {
          timer.current = null;
          r.played = 0;
          r.goal = goalOf(soon);
          control.current?.pause();
          control.current?.seek(r.askedAt);
          setState((s) => ({ ...s, asking: false, missed: r.askedAt }));
        }, soon ? 6000 : ANSWER_WINDOW_MS);
        return false;
      }
      return true;
    },
    [control, soon],
  );
  const { missed } = state;
  const yes = React.useCallback(() => {
    stop();
    const r = run.current;
    r.played = 0;
    r.goal = goalOf(soon);
    haptic.success();
    if (missed !== null) control.current?.play();
    setState((s) => ({ ...s, asking: false, missed: null }));
  }, [control, soon, missed]);
  return { asking: state.asking, missed, yes, tick };
}

/** On the picture, under the watermark, also in full screen. */
export function StillCard({ still }: { still: Still }) {
  const { c, scale } = useLook();
  if (!still.asking && still.missed === null) return null;
  const size = 17 * Math.min(1.3, scale);
  return (
    <View pointerEvents={still.asking ? "box-none" : "auto"} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center", padding: 12, backgroundColor: still.asking ? "transparent" : "rgba(7,8,13,0.72)" }} testID="still">
      <View accessibilityLiveRegion="assertive" style={{ backgroundColor: c.blue, borderRadius: 8, padding: 14, gap: 10, maxWidth: 340, alignSelf: "center" }}>
        <T v="h3" tone="white" center style={{ fontSize: size * 1.15, lineHeight: size * 1.35 }}>
          {still.asking ? "Still watching?" : `It waits at ${clock(still.missed ?? 0)}`}
        </T>
        <Press onPress={still.yes} label={still.asking ? "Yes, I am watching" : "Carry on"} testID="still-yes" style={{ minHeight: 52, borderRadius: 8, backgroundColor: c.lime, alignItems: "center", justifyContent: "center", paddingHorizontal: 22 }}>
          <T v="button" tone="onLime" style={{ fontSize: size, lineHeight: size * 1.2 }}>
            {still.asking ? "Yes" : "Carry on"}
          </T>
        </Press>
      </View>
    </View>
  );
}

import { useIsFocused, useNavigation } from "expo-router";
import * as React from "react";

import { goBack } from "@/next/nav/open";
import { leaveGuard } from "@/next/nav/leave";
import { useBack } from "./back";
import { Confirm } from "./panel";
import { T } from "./text";

/**
 * Words that are typed and not sent: Back asks once before they are gone (the arrow, Android's Back; the iPhone's swipe
 * is off meanwhile). Only for pages that do not keep the words by themselves. `on`: there is something to lose.
 * A page that ends by its own button calls `goBack` and is never asked.
 */
export function AskLeave({ on, home, children = "What you wrote here is not kept." }: { on: boolean; home: string; children?: string }) {
  const [ask, setAsk] = React.useState(false);
  const nav = useNavigation();
  const show = React.useCallback(() => setAsk(true), []);
  useBack(on && !ask, show);
  const front = useIsFocused();
  React.useEffect(() => {
    // A page opened from here must not hear this question.
    if (!on || !front) return;
    nav.setOptions({ gestureEnabled: false });
    const off = leaveGuard.set(show);
    return () => {
      off();
      nav.setOptions({ gestureEnabled: true });
    };
  }, [on, front, nav, show]);
  return (
    <Confirm open={ask} onClose={() => setAsk(false)} title="Leave without saving?" yes="Leave" no="Stay" onYes={() => goBack(home)}>
      <T>{children}</T>
    </Confirm>
  );
}

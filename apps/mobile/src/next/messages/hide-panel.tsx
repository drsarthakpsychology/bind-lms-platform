import * as React from "react";

import { HIDE_REASONS } from "@/next/api/messages";
import { Button, Panel, T } from "@/next/kit";
import { hideTalk } from "./act";
import { Reason } from "./parts";
import { first, type Talk } from "./talks";

/** Hide a post from students. The writer is told kindly, with the reason. */
export function HidePanel({ t, refId, onClose }: { t: Talk | null; refId?: string; onClose: () => void }) {
  const [why, setWhy] = React.useState("");
  const close = () => {
    setWhy("");
    onClose();
  };
  return (
    <Panel
      open={!!t}
      onClose={close}
      title="Hide it from students?"
      testID="hide-panel"
      foot={
        <Button
          icon="eye"
          off={!why.trim() ? "Choose a reason first" : false}
          onPress={() => {
            if (t) hideTalk(t, refId ?? t.ref, why.trim());
            close();
          }}
          testID="hide-yes"
        >
          Hide it
        </Button>
      }
    >
          <T tone="soft">{`${t ? first(t.who) : "The writer"} gets one kind line with your reason. Others only stop seeing it.`}</T>
          <Reason items={HIDE_REASONS} value={why} onChange={setWhy} label="The reason" testID="hide-reason" />
    </Panel>
  );
}

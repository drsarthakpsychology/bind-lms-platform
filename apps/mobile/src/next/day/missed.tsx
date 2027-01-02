import * as React from "react";

import { Button, open } from "@/next/kit";

/** A missed session: its recording when one is linked to it, else all lectures. The link is never guessed from a title. */
export function MissedButton({ recording }: { recording?: string }) {
  return recording ? (
    <Button icon="play" onPress={() => open(`/lecture/${encodeURIComponent(recording)}`)} testID="missed-recording">
      Watch the recording
    </Button>
  ) : (
    <Button icon="play" onPress={() => open("/lectures")} testID="missed-lectures">
      All lectures
    </Button>
  );
}

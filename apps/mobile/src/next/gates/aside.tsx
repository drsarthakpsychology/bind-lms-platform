import * as React from "react";

import { session } from "@/auth";
import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { Beside, Quiet, open } from "@/next/kit";

/** Ways past a first step that may never be closed: a session that is running, a person, and out. */
export function Aside() {
  return (
    <Beside min={6.2}>
      <Quiet tall icon="qr" onPress={() => open("/clinic/scan")} testID="aside-scan">
        Scan a code
      </Quiet>
      <Quiet tall icon="message" onPress={() => void openLink(BRAND.whatsapp)} testID="aside-help">
        Get help
      </Quiet>
      <Quiet tall icon="leave" onPress={() => void session.signOut()} testID="aside-out">
        Log out
      </Quiet>
    </Beside>
  );
}

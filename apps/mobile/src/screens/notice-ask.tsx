import * as React from "react";

import { api } from "@/auth";
import { toast } from "@/ds";
import { closeNoticeAsk, noticeAskStore } from "@/lib/notice-ask";
import { enablePush } from "@/push";
import { PermissionAsk } from "./permission-ask";

export { askForNotices, mayAskAgain } from "@/lib/notice-ask";
const close = closeNoticeAsk;

/** Mounted once, over the app. */
export function NoticeAsk({ active }: { active: boolean }) {
  const open = noticeAskStore.use((s) => s.open);
  return (
    <PermissionAsk
      kind="notifications"
      open={open && active}
      onClose={close}
      onAllowed={() => {
        close();
        toast.show("Notices are on");
      }}
      why="We tell you when a class changes, a new lecture opens, or a leave or doubt is answered."
      ifNo="If you say no, everything still waits for you under the bell."
      ask={async () => {
        const s = await enablePush();
        if (s === "granted") {
          await api.put("/notifications/preferences", { push: true }).catch(() => undefined);
          return true;
        }
        close();
        if (s === "unavailable") toast.show("Notices do not work in this version of the app yet. They wait under the bell.", 6000);
        return false;
      }}
    />
  );
}

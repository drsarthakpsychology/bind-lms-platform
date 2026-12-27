import * as React from "react";

import { useConfig } from "@/api/queries";
import { config } from "@/lib/config";
import { newerBuild } from "@/lib/newer-build";
import { openLink } from "@/lib/open";
import { Notice } from "@/next/kit";

/**
 * One line on Today and Me when a newer version can be downloaded, else null. As a hook, because a page keeps room
 * for a child that draws nothing. The app that stands beside today's is never on that page, so it offers nothing.
 */
export function useUpdateNotice(): React.ReactElement | null {
  const url = newerBuild(useConfig().data?.update, config.appBuild);
  if (!url || config.beside) return null;
  return (
    <Notice key="update" icon="download" word="Update" onPress={() => void openLink(url)} testID="update-line">
      New version ready
    </Notice>
  );
}
export const UpdateNotice = () => useUpdateNotice();

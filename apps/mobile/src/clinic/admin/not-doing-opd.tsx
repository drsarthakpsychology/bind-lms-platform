import * as React from "react";
import { View } from "react-native";

import { useAdminAction } from "@/admin/api";
import { SmallButton } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { T, toast } from "@/ds";
import { layout, space, useTheme } from "@/theme";
import { boardCalls } from "../plan-api";

/**
 * Students of the cohort who are not on the OPD list (owner, 23 Dec 2026): one
 * quiet, folded group on Trackers and Teams, as on the website. No cases are
 * asked of them and no team waits for them. "Add to OPD" has an Undo.
 */
export function NotDoingOpd({ cohortId, people }: { cohortId: string; people: readonly { userId: string; name: string; detail?: string | null }[] }) {
  const c = useTheme();
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [open, setOpen] = React.useState(false);
  if (!people.length) return null;
  const set = async (userId: string, name: string, onList: boolean) => {
    if (busy) return;
    const r = await run("clinic", () => boardCalls.setList({ cohortId, onList, userIds: [userId] }), { tag: userId });
    if (r === undefined) return;
    if (onList) toast.show(`${name} is on the OPD list. They choose morning or evening next.`, { action: { label: "Undo", onPress: () => void set(userId, name, false) } });
    else toast.show(`${name} is off the OPD list again.`);
  };
  return (
    <View style={{ gap: space[1] }} testID="not-doing-opd">
      <View style={{ alignItems: "flex-start" }}>
        <SmallButton label={open ? "Hide not doing OPD" : `Not doing OPD (${people.length})`} onPress={() => setOpen((x) => !x)} testID="not-doing-opd-open" />
      </View>
      {open
        ? people.map((p) => (
            <View key={p.userId} style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: layout.target, borderTopWidth: 1, borderColor: c.hairline }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <T v="body">{p.name}</T>
                {p.detail ? (
                  <T v="caption" tone="muted" num>
                    {p.detail}
                  </T>
                ) : null}
              </View>
              {canWrite ? <SmallButton label="Add to OPD" busy={busy === p.userId} onPress={() => void set(p.userId, p.name, true)} testID={`not-doing-${p.userId}-add`} /> : null}
            </View>
          ))
        : null}
    </View>
  );
}

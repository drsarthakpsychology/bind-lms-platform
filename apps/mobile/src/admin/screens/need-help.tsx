import * as React from "react";
import { View } from "react-native";

import { Button, Row, RowsSkeleton, screenList, T, Filters, filterGroup } from "@/ds";
import { space } from "@/theme";
import { useNeedHelp } from "../api";
import type { NeedHelpReason } from "../contract";
import { Loaded, SmallButton, Tag } from "../kit";
import { openCompose, openStudent } from "../nav";
import { EmptyState, ListRow, Locked, SlotRows } from "../ui";

export const NEED_HELP_REASONS: readonly { id: NeedHelpReason; name: string }[] = [
  { id: "attendance", name: "Low attendance" },
  { id: "quiet", name: "Not opened for 7 days" },
  { id: "cases", name: "OPD cases behind" },
  { id: "assignments", name: "Assignments not sent" },
];

/** Students who need help, with the reason on each name. Tap to open them; one action, Message. */
export function NeedHelp() {
  const q = useNeedHelp();
  const [reason, setReason] = React.useState<"" | NeedHelpReason>("");
  return (
    <Loaded q={q} soon what="who needs help" skeleton={<RowsSkeleton rows={5} />}>
      {(d) => {
        const has = (id: string) => d.students.filter((s) => s.reasons.some((r) => r.key === id));
        const shown = reason ? has(reason) : d.students;
        const unchecked = NEED_HELP_REASONS.filter((r) => d.unchecked.includes(r.id)).map((r) => r.name);
        return (
          <>
            <Filters testID="help-filter" groups={[filterGroup({ label: "Reason", value: reason, onChange: setReason, options: [{ id: "" as const, name: "All", count: d.students.length }, ...NEED_HELP_REASONS.map((r) => ({ ...r, count: has(r.id).length }))], testID: "help-reason" })]} />
            {unchecked.length ? (
              <T v="small" tone="danger" testID="help-unchecked">
                {`Could not check just now: ${unchecked.join(", ")}. Pull down to try again.`}
              </T>
            ) : null}
            {shown.length ? (
              <SlotRows
                list={screenList<(typeof shown)[number]>({
                  data: shown,
                  keyOf: (s) => s.id,
                  render: (s, i) => (
                    <ListRow index={i}>
                      <Row
                        testID={`help-${s.id}`}
                        title={s.name}
                        meta={[s.rollNumber, s.cohorts.join(", ")].filter(Boolean).join(" · ")}
                        below={
                          <View style={{ paddingTop: space[1], gap: space[2] }}>
                            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[1] }}>
                              {s.reasons.map((r) => (
                                <Tag key={r.key} tone="warn">
                                  {r.label}
                                </Tag>
                              ))}
                            </View>
                            {s.messaged ? (
                              <T v="small" tone="muted" testID={`help-${s.id}-messaged`}>
                                {s.messaged}
                              </T>
                            ) : null}
                            <Locked>
                              <View style={{ alignSelf: "flex-start" }}>
                                <SmallButton label="Message" testID={`help-message-${s.id}`} onPress={() => openCompose({ to: [s.id], ...(s.draft ?? d.drafts?.mixed ?? { title: "Checking in" }) })} />
                              </View>
                            </Locked>
                          </View>
                        }
                        onPress={() => openStudent(s.id)}
                      />
                    </ListRow>
                  ),
                  after:
                    shown.length > 1 ? (
                      <Locked>
                        <Button kind="quiet" label={`Message all ${shown.length}`} onPress={() => openCompose({ to: shown.map((s) => s.id), ...(d.drafts?.[reason || (NEED_HELP_REASONS.find((r) => shown.every((s) => s.reasons.length === 1 && s.reasons[0]!.key === r.id))?.id ?? "mixed")] ?? { title: "Checking in" }) })} testID="help-message-all" />
                      </Locked>
                    ) : null,
                })}
              />
            ) : (
              <EmptyState mood="clear" title="Nobody needs help" body={d.students.length ? "Nobody for this reason." : "Everyone is on track."} />
            )}
          </>
        );
      }}
    </Loaded>
  );
}

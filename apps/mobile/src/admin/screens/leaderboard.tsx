import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import { Button, Field, Row, RowsSkeleton, T, FilterRow, filterGroup, TabRow } from "@/ds";
import { space, useTheme } from "@/theme";
import { keepWhileTyping, useLastAnswer } from "@/api/choice";
import { readQuery } from "@/practise/api";
import type { Leaderboard, LeaderboardAdmin, LeaderboardRow } from "@/practise/contract";
import { EmptyState, Panel, PlainLoaded, Screen } from "../ui";

/**
 * The full leaderboard, the admin's way: every student with full names, any
 * cohort, searchable. No "you" row, no points to chase. A row opens the student.
 */
const ADMIN_BOARDS = [
  { id: "league", name: "This week" },
  { id: "overall", name: "All time" },
] as const;
type BoardId = (typeof ADMIN_BOARDS)[number]["id"];

export type AdminFilter = { q: string; cohort: string; sort: LeaderboardAdmin["sort"]; page: number };

/** The board's path with the admin query (only what differs from the defaults). Pure. */
export function boardPath(path: string, f: AdminFilter): string {
  const qs = new URLSearchParams();
  if (f.q.trim()) qs.set("q", f.q.trim());
  if (f.cohort) qs.set("cohort", f.cohort);
  if (f.sort !== "rank") qs.set("sort", f.sort);
  if (f.page > 1) qs.set("page", String(f.page));
  const s = qs.toString();
  return s ? `${path}?${s}` : path;
}

/** The board, batch and order in a path: without the typed name and the page. Pure. */
export function boardChoice(path: string): string {
  const [board = "", query = ""] = path.split("?");
  const qs = new URLSearchParams(query);
  return [board, qs.get("cohort") ?? "", qs.get("sort") ?? ""].join("|");
}

/** Under the name: the batch, and the student's other numbers. */
function under(board: BoardId, r: LeaderboardRow): string {
  const x = r.extra ?? {};
  const more = x.last === undefined ? null : board === "league" ? `last week ${String(x.last)}, all time ${String(x.all)}` : `this week ${String(x.now)}, last week ${String(x.last)}`;
  return [r.title ?? "No batch", more].filter(Boolean).join(" · ");
}

/** Every student on a board (GET /leaderboards/:board answers an admin with full names, cohorts, search and pages). */
export function AdminLeaderboardScreen() {
  const c = useTheme();
  const [board, setBoardRaw] = React.useState<BoardId>("league");
  const [f, setF] = React.useState<AdminFilter>({ q: "", cohort: "", sort: "rank", page: 1 });
  const [draft, setDraft] = React.useState("");
  const patch = (x: Partial<AdminFilter>) => setF((o) => ({ ...o, page: 1, ...x }));
  const setBoard = (b: BoardId) => {
    setBoardRaw(b);
    setF((o) => ({ ...o, page: 1 }));
  };
  // While the next page or a name loads, the last rows stay up (no blank); another board, batch or order starts clean.
  const read = readQuery<Leaderboard>(boardPath(`/leaderboards/${board}`, f));
  const q = useQuery({ ...read, placeholderData: keepWhileTyping(read.queryKey, (key) => boardChoice(String(key[2]))) });
  const admin = q.data?.admin;
  // The batches in the filter stay while the rows load.
  const last = useLastAnswer(q.data)?.admin;
  return (
    <Screen title="Leaderboard" lead={admin ? `${admin.total.toLocaleString("en-IN")} students` : last ? " " : undefined} testID="admin-leaderboard">
      <TabRow tabs={ADMIN_BOARDS.map((b) => ({ id: b.id, name: b.name }))} value={board} onChange={setBoard} />
      <FilterRow
        testID="board-filter"
        groups={[
          filterGroup({ label: "Batch", value: f.cohort, onChange: (v) => patch({ cohort: v }), testID: "board-cohort", options: [{ id: "", name: "All batches" }, ...(last?.cohorts ?? []).map((x) => ({ id: x.id, name: x.name }))] }),
          filterGroup({ label: "Order", value: f.sort, onChange: (v) => patch({ sort: v }), testID: "board-sort", options: [{ id: "rank", name: "By rank" }, { id: "name", name: "By name" }, { id: "cohort", name: "By batch" }] }),
        ]}
      >
        <Field label="Find a student" value={draft} onChangeText={setDraft} onSubmitEditing={() => patch({ q: draft })} returnKeyType="search" placeholder="Name" testID="board-search" />
      </FilterRow>
      <PlainLoaded q={q} what="the leaderboard" skeleton={<RowsSkeleton rows={8} />}>
        {(b) =>
          b.rows.length ? (
            <View style={{ gap: space[3] }}>
              <Panel rows>
                {b.rows.map((r, i) => (
                  <Row
                    key={`${r.rank}-${r.name}-${i}`}
                    testID={`board-row-${i}`}
                    title={r.name}
                    meta={under(board, r)}
                    icon={
                      <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: r.rank <= 3 ? c.ink : c.bg, alignItems: "center", justifyContent: "center" }}>
                        <T v="caption" num style={{ color: r.rank <= 3 ? c.bg : c.ink }}>
                          {r.rank}
                        </T>
                      </View>
                    }
                    trailing={r.points.toLocaleString("en-IN")}
                    accessibilityLabel={`Rank ${r.rank}. ${r.name}. ${r.points} points. ${r.title ?? "No batch"}`}
                  />
                ))}
              </Panel>
              {b.admin && b.admin.pages > 1 ? (
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] }}>
                  <Button kind="quiet" small label="Previous" disabled={b.admin.page <= 1} onPress={() => setF((o) => ({ ...o, page: o.page - 1 }))} testID="board-prev" />
                  <T v="small" tone="muted" num>{`Page ${b.admin.page} of ${b.admin.pages}`}</T>
                  <Button kind="quiet" small label="Next" disabled={b.admin.page >= b.admin.pages} onPress={() => setF((o) => ({ ...o, page: o.page + 1 }))} testID="board-next" />
                </View>
              ) : null}
            </View>
          ) : (
            <EmptyState title={f.q ? `Nobody called "${f.q}"` : "Nobody on this board yet"} body={f.q ? "Try part of the name." : "Students show here once they earn points."} />
          )
        }
      </PlainLoaded>
    </Screen>
  );
}

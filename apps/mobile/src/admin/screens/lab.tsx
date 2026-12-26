import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import type { AdminLabChart, AdminLabList, AdminLabMarks, AdminLabRecord, AdminLabRow, AdminLabTable } from "@/api/contract";
import { keepWhileTyping, useLastAnswer } from "@/api/choice";
import { pushOnce } from "@/api/prefetch";
import { showNow } from "@/api/optimistic";
import { keys } from "@/api/queries";
import { api } from "@/auth";
import { messageOf } from "@/api/errors";
import { Button, Row, RowsSkeleton, screenList, Sheet, T, FilterRow, filterGroup } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { space, useTheme } from "@/theme";
import { day } from "../format";
import { Block, Facts, Figures, FilterChips, Loaded, Meter, Notice, Quiet, SearchBox, Status } from "../kit";
import { guarded, useAdminRole } from "../role";
import { ControlSwitch, EmptyState, ListRow, Panel, Screen, SlotRows } from "../ui";

/**
 * Lab work (read only): who has done each Psychology Lab practical, their key
 * number and their report, with the website's filters (cohort, practical,
 * name). A row opens one student's practical: their runs, the numbers and the
 * full report with the checklist. Any admin can read it; nothing here changes
 * anything. The website's pages are /admin/lab and /admin/lab/:user/:exp.
 */

const enc = encodeURIComponent;

const labPath = (f: { cohort: string; exp: string; q: string; cursor?: string }) => {
  const qs = new URLSearchParams();
  if (f.cohort) qs.set("cohort", f.cohort);
  if (f.exp) qs.set("exp", f.exp);
  if (f.q) qs.set("q", f.q);
  if (f.cursor) qs.set("cursor", f.cursor);
  const t = qs.toString();
  return `/admin/lab${t ? `?${t}` : ""}`;
};

/** The first page of the list for these filters (the server pages 200 at a time). The last answer stays while a name is typed, not when the batch or the practical changes. */
export const useAdminLab = (cohort: string, exp: string, q: string) => {
  const queryKey = keys.admin("lab", `${cohort}|${exp}|${q}`);
  return useQuery({
    queryKey,
    queryFn: () => api.get<AdminLabList>(labPath({ cohort, exp, q })),
    staleTime: 60_000,
    placeholderData: keepWhileTyping(queryKey, (key) => String(key[2]).split("|", 2)),
  });
};

export const useAdminLabRecord = (userId: string, exp: string, run: string) =>
  useQuery({
    queryKey: keys.admin("lab-record", `${userId}|${exp}|${run}`),
    queryFn: () => api.get<AdminLabRecord>(`/admin/lab/${enc(userId)}/${enc(exp)}${run ? `?run=${enc(run)}` : ""}`),
    enabled: userId.length > 0 && exp.length > 0,
  });

/** The report line under a name, as the website words it. Pure, so it is tested. */
export function labReportLine(r: Pick<AdminLabRow, "report">): { text: string; tone: "ok" | "warn" | "quiet" } {
  if (!r.report) return { text: "No report yet", tone: "quiet" };
  const text = `${r.report.met} of ${r.report.total} checks`;
  if (!r.report.hasText) return { text, tone: "warn" };
  return { text, tone: r.report.met === r.report.total ? "ok" : "warn" };
}

/**
 * The loaded rows under each practical's heading, with the server's count for
 * the whole view. A practical nobody has done shows its "no one" line once
 * every page is in.
 */
export function labListItems(d: Pick<AdminLabList, "practicals" | "counts">, rows: readonly AdminLabRow[], exp: string, more: boolean): LabItem[] {
  const out: LabItem[] = [];
  for (const p of d.practicals) {
    if (exp && p.id !== exp) continue;
    const list = rows.filter((r) => r.exp === p.id);
    const count = d.counts[p.id] ?? list.length;
    if (!list.length && (count > 0 || more)) continue;
    out.push({ kind: "head", id: p.id, title: p.title, count, empty: count === 0 });
    for (const r of list) out.push({ kind: "row", row: r });
  }
  return out;
}
type LabItem = { kind: "head"; id: string; title: string; count: number; empty: boolean } | { kind: "row"; row: AdminLabRow };

/** Typing waits this long before the server is asked. */
const SEARCH_WAIT_MS = 300;

export function AdminLabScreen() {
  const [cohort, setCohort] = React.useState("");
  const [exp, setExp] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [needle, setNeedle] = React.useState("");
  React.useEffect(() => {
    const t = setTimeout(() => setNeedle(search.trim().slice(0, 80)), SEARCH_WAIT_MS);
    return () => clearTimeout(t);
  }, [search]);
  const q = useAdminLab(cohort, exp, needle);
  const d = q.data;
  // The filter's names stay while another view loads; the rows never do.
  const last = useLastAnswer(d);
  // Later pages, for this view only: a new filter starts again from the first page.
  const view = `${cohort}|${exp}|${needle}|${d?.status === "ok" ? d.total : ""}`;
  const [extra, setExtra] = React.useState<{ view: string; rows: AdminLabRow[]; next: string | null }>({ view, rows: [], next: null });
  const [loadingMore, setLoadingMore] = React.useState(false);
  const pages = extra.view === view ? extra : { view, rows: [], next: null };
  const next = pages.rows.length ? pages.next : d?.status === "ok" ? d.next : null;
  const rows = d && d.status === "ok" ? [...d.rows, ...pages.rows] : [];
  const showMore = async () => {
    if (!next || loadingMore) return;
    setLoadingMore(true);
    try {
      const r = await api.get<AdminLabList>(labPath({ cohort, exp, q: needle, cursor: next }));
      setExtra({ view, rows: [...pages.rows, ...r.rows], next: r.next });
    } catch (e) {
      toast.show(messageOf(e));
    } finally {
      setLoadingMore(false);
    }
  };
  const items = d && d.status === "ok" ? labListItems(d, rows, exp, !!next) : [];
  const list =
    d && d.status === "ok"
      ? screenList<LabItem>({
          data: items,
          keyOf: (it) => (it.kind === "head" ? `h:${it.id}` : `r:${it.row.userId}:${it.row.exp}`),
          typeOf: (it) => it.kind,
          render: (it, i) => {
            if (it.kind === "head") {
              return (
                <View style={{ paddingTop: i === 0 ? 0 : space[5], paddingBottom: space[2], gap: space[2] }}>
                  <Block title={it.title} count={it.count || undefined} />
                  {it.empty ? <Quiet>{`No one has done this one${needle || cohort ? " in this view" : " yet"}.`}</Quiet> : null}
                </View>
              );
            }
            const r = it.row;
            const prev = items[i - 1];
            const rl = labReportLine(r);
            return (
              <ListRow index={prev?.kind === "head" ? 0 : 1}>
                <Row
                  testID={`lab-row-${r.userId}-${r.exp}`}
                  title={r.name}
                  meta={[r.cohort, r.key ?? "No key number", !r.usable ? "Not enough clean trials" : r.mode !== "timed" ? r.modeLabel : null].filter(Boolean).join(" · ")}
                  below={
                    <View style={{ paddingTop: space[1], gap: 2 }}>
                      <Status tone={rl.tone}>{rl.text}</Status>
                      {r.snippet ? (
                        <T v="caption" tone="muted" numberOfLines={2}>
                          {r.snippet}
                        </T>
                      ) : null}
                    </View>
                  }
                  trailing={day(r.at, true)}
                  onPress={() => pushOnce(`/admin/lab/${enc(r.userId)}/${enc(r.exp)}`)}
                />
              </ListRow>
            );
          },
          after: next ? (
            <View style={{ paddingTop: space[4] }}>
              <Button kind="quiet" label="Show more" busy={loadingMore} onPress={() => showMore()} testID="lab-more" />
            </View>
          ) : undefined,
        })
      : null;
  return (
    <Screen title="Lab work" lead="Who has done each practical, their numbers and their reports." testID="admin-lab" onRefresh={() => void q.refetch()} refreshing={q.isRefetching} listSlot>
      <Panel rows>
        <Row title="Show or hide experiments" meta="Hide one without closing the Lab" onPress={() => pushOnce("/admin/lab/experiments")} testID="lab-open-marks" />
      </Panel>
      {last?.status === "ok" ? (
        <FilterRow
          testID="lab-work-filter"
          groups={[
            filterGroup({ label: "Batch", value: cohort, onChange: setCohort, options: [{ id: "", name: "All batches" }, ...last.cohorts.map((c) => ({ id: c.id, name: c.name })), { id: "none", name: "No batch" }], testID: "lab-cohort" }),
            filterGroup({ label: "Practical", value: exp, onChange: setExp, options: [{ id: "", name: "All practicals" }, ...last.practicals.map((p) => ({ id: p.id, name: p.title }))], testID: "lab-exp" }),
          ]}
        >
          <SearchBox value={search} onChange={setSearch} placeholder="Search by student name" label="Search by student name" testID="lab-search" />
        </FilterRow>
      ) : null}
      <Loaded q={q} soon what="Lab work" skeleton={<RowsSkeleton rows={6} />}>
        {(data) =>
          data.status === "not_ready" ? (
            <Notice testID="lab-not-ready">Not ready yet. It needs a database update first: see the System page. After that, student practicals show up here.</Notice>
          ) : (
            <View style={{ gap: space[4] }}>
              <SlotRows list={list} />
              <Figures items={data.practicals.filter((p) => !exp || p.id === exp).map((p) => ({ value: `${data.counts[p.id] ?? 0} of ${data.inScope}`, label: `${p.title} done` }))} />
              {!data.total && !needle && !cohort && !exp ? <EmptyState title="No Lab work yet" body="Student practicals show here once they are done." testID="lab-empty" /> : null}
            </View>
          )
        }
      </Loaded>
    </Screen>
  );
}

type LabMarkItem = AdminLabMarks["items"][number];
const marksKey = keys.admin("lab-marks");

/** One experiment's line in the list: what students see, and whether a teacher has checked it. Pure, so it is tested. */
export const labMarkLine = (m: Pick<LabMarkItem, "hidden" | "checked">) => `${m.hidden ? "Hidden from students" : "Shown to students"} · ${m.checked ? "Checked by a teacher" : "Not checked yet"}`;

/** Every Lab experiment: tap one to hide it from students, or to say a teacher has checked it. Each switch saves at once. */
export function AdminLabMarksScreen() {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const q = useQuery({ queryKey: marksKey, queryFn: () => api.get<AdminLabMarks>("/admin/lab/experiments") });
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const open = q.data?.items.find((m) => m.id === openId) ?? null;
  const patch = (id: string, change: Partial<LabMarkItem>) => (old: AdminLabMarks): AdminLabMarks => ({ ...old, items: old.items.map((m) => (m.id === id ? { ...m, ...change } : m)) });
  const set = async (id: string, change: { hidden: boolean } | { checked: boolean }) => {
    if (saving) return;
    await guarded(role, "switch", async () => {
      setSaving(true);
      const undo = showNow<AdminLabMarks>(qc, marksKey, patch(id, change));
      try {
        const saved = await api.post<LabMarkItem>("/admin/lab/experiments", { id, ...change });
        showNow<AdminLabMarks>(qc, marksKey, patch(id, saved));
        haptic.success();
      } catch (e) {
        undo();
        haptic.warn();
        toast.show(messageOf(e));
      } finally {
        setSaving(false);
      }
    });
  };
  return (
    <Screen title="Lab experiments" lead="Hide one experiment without closing the Lab" testID="admin-lab-marks" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Loaded q={q} soon what="Lab experiments" skeleton={<RowsSkeleton rows={6} />}>
        {(d) => (
          <Panel rows>
            {d.items.map((m) => (
              <Row key={m.id} title={m.title} meta={labMarkLine(m)} onPress={() => setOpenId(m.id)} testID={`lab-mark-${m.id}`} />
            ))}
          </Panel>
        )}
      </Loaded>
      <Sheet open={!!open} onClose={() => setOpenId(null)} title={open?.title} testID="lab-mark-sheet">
        {open ? (
          <View style={{ gap: space[3] }}>
            <ControlSwitch title="Show to students" meta="Hiding it keeps the work students have done." value={!open.hidden} onChange={(v) => void set(open.id, { hidden: !v })} testID="lab-mark-show" />
            <ControlSwitch title="Checked by a teacher" meta="Only admins see this." value={open.checked} onChange={(v) => void set(open.id, { checked: v })} testID="lab-mark-checked" />
            <Button kind="text" full label="Close" onPress={() => setOpenId(null)} />
          </View>
        ) : null}
      </Sheet>
    </Screen>
  );
}

const when = (iso: string) => {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const d = new Date(t + 5.5 * 3600_000);
  const h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, "0");
  return `${day(iso, true)}, ${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`;
};

function Table({ t }: { t: AdminLabTable }) {
  const c = useTheme();
  const cell = { minWidth: 88, paddingVertical: space[2], paddingRight: space[3] } as const;
  return (
    <View style={{ gap: space[2] }}>
      <T v="small" style={{ fontWeight: "600" }}>
        {t.caption}
      </T>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}>
        <View>
          <View style={{ flexDirection: "row", borderBottomWidth: 1, borderColor: c.hairline }}>
            {t.head.map((h, i) => (
              <View key={i} style={cell}>
                <T v="caption" tone="muted">
                  {h}
                </T>
              </View>
            ))}
          </View>
          {t.rows.map((r, i) => (
            <View key={i} style={{ flexDirection: "row", borderBottomWidth: 1, borderColor: c.hairline }}>
              {r.map((v, k) => (
                <View key={k} style={cell}>
                  <T v="small" num={typeof v === "number"}>
                    {String(v)}
                  </T>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      {t.note ? (
        <T v="caption" tone="muted">
          {t.note}
        </T>
      ) : null}
    </View>
  );
}

/** The chart's numbers: bars as meters; a line chart as its table (the same numbers the website draws). */
function Chart({ chart }: { chart: AdminLabChart }) {
  if (chart.kind === "bars") {
    const top = Math.max(1e-9, ...chart.items.map((it) => Math.abs(it.value)));
    return (
      <View style={{ gap: space[3] }} testID="lab-chart">
        <T v="small" style={{ fontWeight: "600" }}>
          {chart.label}
        </T>
        {chart.items.map((it) => (
          <View key={it.label} style={{ gap: space[1] }}>
            <Row title={it.label} trailing={`${Number.isInteger(it.value) ? it.value : it.value.toFixed(1)}${chart.unit ? ` ${chart.unit}` : ""}`} chevron={false} />
            <Meter pct={(Math.abs(it.value) / top) * 100} tone={it.highlight ? "warn" : "info"} />
          </View>
        ))}
      </View>
    );
  }
  return <Table t={{ caption: chart.label, head: [chart.xLabel, ...chart.series.map((s) => s.name)], rows: chart.labels.map((l, i) => [l, ...chart.series.map((s) => (Number.isFinite(s.values[i]) ? Number(s.values[i]!.toFixed(2)) : ""))]) }} />;
}

/** One student's practical: their runs, the numbers and the full report with the checklist. */
export function AdminLabRecordScreen() {
  const p = useLocalSearchParams<{ userId?: string; exp?: string }>();
  const userId = typeof p.userId === "string" ? p.userId : "";
  const exp = typeof p.exp === "string" ? p.exp : "";
  const [run, setRun] = React.useState("");
  const q = useAdminLabRecord(userId, exp, run);
  const d = q.data;
  return (
    <Screen
      title={d && d.status === "ok" ? d.name : "Lab work"}
      lead={d && d.status === "ok" ? `${d.expTitle} · ${d.cohort}` : undefined}
      testID="admin-lab-record"
      onRefresh={() => void q.refetch()}
      refreshing={q.isRefetching}
    >
      <Loaded q={q} soon what="this student's Lab work" skeleton={<RowsSkeleton rows={6} />}>
        {(r) =>
          r.status === "not_ready" ? (
            <Notice>Not ready yet. The Lab runs table is not in the database.</Notice>
          ) : r.status === "none" ? (
            <EmptyState title="No record" body="This student has no run of this practical." testID="lab-none" />
          ) : (
            <View style={{ gap: space[6] }}>
              {r.runs.length > 1 ? (
                <FilterChips label="Runs" value={r.run} onChange={setRun} options={r.runs.map((x) => ({ id: x.id, name: `${when(x.at)} · ${x.modeLabel}` }))} testID="lab-runs" />
              ) : null}
              <Block title="Numbers">
                {r.numbers ? (
                  <View style={{ gap: space[5] }}>
                    <Facts items={r.numbers.facts} />
                    {r.numbers.reading ? <T v="small">{r.numbers.reading}</T> : null}
                    {r.numbers.tables.map((t, i) => (
                      <Table key={i} t={t} />
                    ))}
                    {r.numbers.chart ? <Chart chart={r.numbers.chart} /> : null}
                    {r.numbers.exclusions.map((x) => (
                      <T key={x} v="caption" tone="muted">
                        {x}
                      </T>
                    ))}
                  </View>
                ) : (
                  <Quiet>The numbers for this run could not be read.</Quiet>
                )}
              </Block>
              <Block title="Lab report">
                {r.report?.sections ? (
                  <View style={{ gap: space[5] }} testID="lab-report">
                    <Status tone={r.report.met === r.report.total ? "ok" : "warn"}>{`${r.report.met} of ${r.report.total} checks`}</Status>
                    {r.report.sections.map((s) => (
                      <View key={s.title} style={{ gap: space[1] }}>
                        <T v="small" style={{ fontWeight: "600" }}>
                          {s.title}
                        </T>
                        <T v="body" selectable>
                          {s.text || "Nothing written."}
                        </T>
                      </View>
                    ))}
                    {r.report.checks.length ? (
                      <Panel>
                        <View style={{ gap: space[3] }}>
                          {r.report.checks.map((it) => (
                            <View key={it.label} style={{ gap: 2 }}>
                              <Status tone={it.met ? "ok" : "warn"}>{it.label}</Status>
                              <T v="caption" tone="muted">
                                {it.feedback}
                              </T>
                            </View>
                          ))}
                        </View>
                      </Panel>
                    ) : null}
                    <T v="caption" tone="muted">
                      {"The checklist looks for parts of a report and the student's own numbers. It cannot judge how well they explain or argue."}
                    </T>
                  </View>
                ) : r.report ? (
                  <Quiet>{`${r.report.met} of ${r.report.total} checks were met. The text was not kept for this run.`}</Quiet>
                ) : (
                  <Quiet>No report for this run.</Quiet>
                )}
              </Block>
            </View>
          )
        }
      </Loaded>
    </Screen>
  );
}

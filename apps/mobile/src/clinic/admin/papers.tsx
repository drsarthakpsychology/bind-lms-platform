import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useLastAnswer } from "@/api/choice";
import type * as W from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { useRefreshAdmin } from "@/admin/api";
import { findIn } from "@/admin/find";
import { MoreRows, Quiet, SearchBox, Status, Tag } from "@/admin/kit";
import { EmptyState, Group, Panel, Pinned, Screen, SlotRows } from "@/admin/ui";
import { Button, Field, Row, Sheet, T, screenList, toast, FilterRow, filterGroup } from "@/ds";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { space } from "@/theme";
import { dateLabel } from "../logic";
import { FILTER_NAME, KIND_NAME, PAPER_FILTERS, type AdminPapers } from "../papers";
import { useAdminVisits } from "../api";
import { lineWords } from "../requests";
import { openSession } from "./today";
import { boardCalls, useAdminPapers } from "../plan-api";
import { BOARD_OFF, openOpdStudent } from "./board";
import { ClinicListSkeleton, ClinicLoaded } from "./kit";
import { RelinkPaper } from "./relink";
import { VisitCases } from "./visits";

type Paper = W.ClinicOpdAdminPaper;
type Missing = W.ClinicOpdMissingPaper;
type Item = { kind: "paper"; p: Paper } | { kind: "missing"; m: Missing };
const ORDER: W.ClinicOpdPaperFilter[] = ["waiting", "missing", "late", "redo", "accepted"];
/** Who may open this list: the server says no (403) to anyone else. */
export const NO_ACCESS = "Only the Super Admin and staff who accept case PDFs can open this. Ask a Super Admin for access.";

export const paperMeta = (p: Paper): string => [`Case on ${dateLabel(p.caseDate)}`, p.caseSource === "opd" ? "" : "done offline", p.version > 1 ? `version ${p.version}` : "", p.late ? "late" : "", p.check?.found.length ? "please look" : p.check?.scan ? "scan, please look" : "", p.reviewer && p.reviewedAt ? `reviewed by ${p.reviewer}` : ""].filter(Boolean).join(" · ");
const STATUS_WORD: Partial<Record<Paper["status"], string>> = { submitted: "To check", under_review: "Opened", approved: "Accepted", changes_requested: "Sent back", rejected: "Not accepted" };

/** The papers to go through one by one: those waiting for review, oldest first. */
export const reviewQueue = (papers: Paper[]): Paper[] => papers.filter((p) => p.status === "submitted" || p.status === "under_review").sort((a, b) => ((a.uploadedAt ?? "") < (b.uploadedAt ?? "") ? -1 : 1));

/** One paper: open the PDF (a short private link, in the phone's own viewer), then approve, ask for changes or not accept. The next waiting paper opens after a decision. */
function ReviewSheet({ p, canReview, onClose, onDecided }: { p: Paper | null; canReview: boolean; onClose: () => void; onDecided: (id: string) => void }) {
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [opening, setOpening] = React.useState(false);
  const open = async () => {
    if (!p) return;
    setOpening(true);
    try {
      const l = await boardCalls.file(p.id);
      await openLink(l.url);
    } catch (e) {
      toast.show(messageOf(e));
    } finally {
      setOpening(false);
    }
  };
  // Not the generic view-only guard: staff with the review permission may review (the server checks); the buttons show only when the server says this viewer can review.
  const decide = async (decision: W.ClinicOpdPaperReviewBody["decision"]) => {
      if (!p) return;
      if (decision !== "approve" && !note.trim()) {
        haptic.warn();
        return setError("Write what needs to change, so the student knows what to fix.");
      }
      setError(null);
      setBusy(decision);
      try {
        await boardCalls.review(p.id, { decision, ...(note.trim() ? { note: note.trim() } : {}) });
        haptic.success();
        toast.show(decision === "approve" ? `Accepted. ${p.name ?? "The student"} is told.` : decision === "changes" ? `Sent back. ${p.name ?? "The student"} is told.` : `Not accepted. ${p.name ?? "The student"} is told.`);
        setNote("");
        onDecided(p.id);
      } catch (e) {
        haptic.warn();
        setError(messageOf(e));
      } finally {
        setBusy(null);
      }
    };
  return (
    <Sheet open={!!p} onClose={onClose} title={p ? `${p.name ?? "Student"}, ${KIND_NAME[p.kind].toLowerCase()}` : ""} testID="paper-review">
      {p ? (
        <View style={{ gap: space[4] }}>
          <T v="small" tone="muted">
            {paperMeta(p)}
          </T>
          {p.reviewNote ? <T v="small">{`Last note: ${p.reviewNote}`}</T> : null}
          <Button kind="quiet" label={opening ? "Opening" : "Open the PDF"} busy={opening} onPress={() => void open()} testID="paper-open" />
          {canReview ? (
            <>
              <Field label="Note to the student (needed to send it back)" value={note} onChangeText={setNote} maxLength={1000} error={error} testID="paper-note" />
              <Button label="Accept" busy={busy === "approve"} disabled={!!busy && busy !== "approve"} onPress={() => void decide("approve")} testID="paper-approve" />
              <Button kind="quiet" label="Send back" busy={busy === "changes"} disabled={!!busy && busy !== "changes"} onPress={() => void decide("changes")} testID="paper-changes" />
            </>
          ) : null}
          {canReview ? <RelinkPaper p={p} /> : null}
          <MoreRows
            testID="paper-more"
            items={[
              { label: "Open the student's OPD page", onPress: () => openOpdStudent(p.userId), testID: "paper-student" },
              canReview && { label: "Refuse it", meta: "It does not count. Write the reason above first", danger: true, onPress: () => decide("reject"), testID: "paper-reject" },
            ]}
          />
        </View>
      ) : null}
    </Sheet>
  );
}

/** The finder over the offline papers: it stays while another filter loads. */
function PapersFind({ filter, setFilter, query, setQuery }: { filter: W.ClinicOpdPaperFilter; setFilter: (f: W.ClinicOpdPaperFilter) => void; query: string; setQuery: (q: string) => void }) {
  return (
    <Pinned>
      <FilterRow
        testID="papers-find"
        groups={[filterGroup({ label: "Show", value: filter, onChange: setFilter, testID: "papers-filter", options: ORDER.map((f) => ({ id: f, name: FILTER_NAME[f] })), none: "waiting", say: true })]}
      >
        <SearchBox value={query} onChange={setQuery} placeholder="Find a student" label="Find a student's papers by name or roll number" testID="papers-search" />
      </FilterRow>
    </Pinned>
  );
}

function PapersBody({ d, filter, query }: { d: AdminPapers; filter: W.ClinicOpdPaperFilter; query: string }) {
  const qc = useQueryClient();
  const [openId, setOpenId] = React.useState<string | null>(null);
  const typed = React.useDeferredValue(query);
  const items: Item[] = React.useMemo(() => {
    const ps: Item[] = (filter === "waiting" ? reviewQueue(d.papers) : d.papers).map((p) => ({ kind: "paper", p }));
    const ms: Item[] = filter === "missing" ? (d.missing ?? []).map((m) => ({ kind: "missing", m })) : [];
    return findIn([...ps, ...ms], { query: typed, person: (x) => (x.kind === "paper" ? { name: x.p.name, roll: x.p.roll } : { name: x.m.name, roll: x.m.roll }) });
  }, [d, filter, typed]);
  const papers = items.flatMap((x) => (x.kind === "paper" ? [x.p] : []));
  const open = papers.find((p) => p.id === openId) ?? null;
  return (
    <View style={{ gap: space[4] }}>
      <SlotRows
        list={
          items.length
            ? screenList<Item>({
                data: items,
                keyOf: (x) => (x.kind === "paper" ? x.p.id : `m-${x.m.caseId}-${x.m.kind}`),
                render: (x) =>
                  x.kind === "paper" ? (
                    <Row key={x.p.id} testID={`papers-row-${x.p.id}`} title={x.p.name ?? "Student"} meta={paperMeta(x.p)} trailing={<Tag tone={x.p.late ? "warn" : "quiet"}>{STATUS_WORD[x.p.status] ?? "Paper"}</Tag>} onPress={() => setOpenId(x.p.id)} />
                  ) : (
                    <Row key={`m-${x.m.caseId}-${x.m.kind}`} testID={`papers-missing-${x.m.caseId}`} title={x.m.name ?? "Student"} meta={`${KIND_NAME[x.m.kind]} for the case on ${dateLabel(x.m.caseDate)}${x.m.dueOn ? `, due ${dateLabel(x.m.dueOn)}` : ""}`} trailing={<Tag tone="alert">Missing</Tag>} onPress={() => openOpdStudent(x.m.userId)} />
                  ),
              })
            : null
        }
      />
      {items.length ? null : <Quiet>{query.trim() ? "No student matches. Check the spelling, or try the roll number." : filter === "waiting" ? "Nothing to check. Every paper is done." : filter === "missing" ? "No papers are missing." : `No papers in ${FILTER_NAME[filter].toLowerCase()}.`}</Quiet>}
      <ReviewSheet
        key={openId ?? "none"}
        p={open}
        canReview={d.canReview}
        onClose={() => setOpenId(null)}
        onDecided={(id) => {
          // One by one: the next paper waiting opens by itself.
          const queue = reviewQueue(papers);
          const i = queue.findIndex((p) => p.id === id);
          const next = queue.find((p, j) => j > i && p.id !== id) ?? queue.find((p) => p.id !== id) ?? null;
          setOpenId(filter === "waiting" ? (next?.id ?? null) : null);
          void qc.invalidateQueries({ queryKey: ["admin"] });
        }}
      />
    </View>
  );
}

/** The papers of cases done offline only: an OPD day has its one PDF in the list before them. */
const offlineOnly = (d: AdminPapers): AdminPapers => ({ ...d, papers: d.papers.filter((p) => p.caseSource !== "opd"), missing: d.missing?.filter((m) => m.caseSource !== "opd"), counts: undefined });

/** PDFs of days whose session was never made. */
const looseVisits = (d: W.ClinicAdminVisitCases): W.ClinicAdminVisitCases => ({ ...d, waiting: d.waiting.filter((v) => !v.sessionId), sentBack: d.sentBack.filter((v) => !v.sessionId), accepted: [], notSent: [] });

/** The OPD sessions up to today, as on the website: the ones with work first, each opens its own page. */
function OpdSessions({ list }: { list: readonly W.ClinicOpdSessionLine[] }) {
  const [open, setOpen] = React.useState(false);
  const work = list.filter((s) => s.waiting || s.left).sort((a, b) => Number(!a.waiting) - Number(!b.waiting) || (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const done = list.filter((s) => !s.waiting && !s.left);
  const row = (s: W.ClinicOpdSessionLine) => {
    const w = lineWords(s);
    return <Row key={s.sessionId} testID={`opd-line-${s.sessionId}`} title={`${dateLabel(s.date)}, ${s.batch}`} meta={w.tone === "ok" ? undefined : `${s.present} of ${s.expected} present`} trailing={<Status tone={w.tone}>{w.text}</Status>} onPress={() => openSession(s.sessionId)} />;
  };
  return (
    <>
      <Group title="To do" count={work.length || undefined} testID="opd-lines">
        {work.length ? <Panel rows>{work.map(row)}</Panel> : <Quiet>Every OPD session is done.</Quiet>}
      </Group>
      {done.length ? (
        <View style={{ gap: space[2] }}>
          <Button kind="text" label={open ? "Hide done" : `Done (${done.length})`} onPress={() => setOpen(!open)} testID="opd-lines-done" />
          {open ? <Panel rows>{done.map(row)}</Panel> : null}
        </View>
      ) : null}
    </>
  );
}

/**
 * OPD attendance: the sessions, each with its own page where cases are approved.
 * Papers of cases done offline (one for each case) are behind one quiet
 * button. Super Admin, or staff with the review permission. `?show=` (an older
 * link) opens the offline papers.
 */
export function AdminOpdPapersScreen() {
  const params = useLocalSearchParams<{ show?: string }>();
  const asked = PAPER_FILTERS.includes(params.show as W.ClinicOpdPaperFilter) ? (params.show as W.ClinicOpdPaperFilter) : null;
  const [filter, setFilter] = React.useState<W.ClinicOpdPaperFilter>(asked ?? "waiting");
  const [offline, setOffline] = React.useState(!!asked);
  const visits = useAdminVisits();
  const q = useAdminPapers({ state: filter });
  const [query, setQuery] = React.useState("");
  const last = useLastAnswer(q.data);
  const { refresh, refreshing } = useRefreshAdmin();
  const no = (x: { isError: boolean; error: unknown }) => x.isError && x.error instanceof ApiFailure && (x.error.status === 403 || x.error.code === "forbidden");
  return (
    <Screen listSlot testID="admin-opd-papers" title="OPD attendance" onRefresh={refresh} refreshing={refreshing}>
      {no(q) || no(visits) ? (
        <EmptyState title="No access to OPD attendance" body={NO_ACCESS} testID="papers-denied" />
      ) : offline ? (
        <View style={{ gap: space[4] }}>
          <Button kind="text" label="Back to OPD attendance" onPress={() => { setOffline(false); setQuery(""); }} testID="papers-to-visits" />
          {last?.ready ? <PapersFind filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} /> : null}
          <ClinicLoaded admin q={q} what="the papers" skeleton={<ClinicListSkeleton search={!last?.ready} chips={!last?.ready} rows={6} />}>
            {(d) => (d.ready ? <PapersBody d={offlineOnly(d)} filter={filter} query={query} /> : <EmptyState title={BOARD_OFF.title} body={BOARD_OFF.body} testID="papers-admin-off" />)}
          </ClinicLoaded>
        </View>
      ) : (
        <ClinicLoaded admin q={visits} what="the OPD sessions" skeleton={<ClinicListSkeleton rows={6} />}>
          {(d) =>
            d.ready ? (
              <View style={{ gap: space[5] }}>
                {d.sessions ? <OpdSessions list={d.sessions} /> : null}
                {/* A day with no session (or an older server) has no page of its own: its PDF is decided here. */}
                {!d.sessions || looseVisits(d).waiting.length + looseVisits(d).sentBack.length ? <VisitCases d={d.sessions ? looseVisits(d) : d} write={!!(last?.ready && last.canReview)} /> : null}
                <Button kind="text" label="Papers of cases done offline" onPress={() => setOffline(true)} testID="papers-offline" />
              </View>
            ) : (
              <EmptyState title={BOARD_OFF.title} body={BOARD_OFF.body} testID="papers-admin-off" />
            )
          }
        </ClinicLoaded>
      )}
    </Screen>
  );
}

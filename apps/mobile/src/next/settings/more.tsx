import * as React from "react";

import { useCohorts, useEnquiries, useSystem } from "@/admin/api";
import { liveCalls, useBatchesISee, type Batch } from "@/admin/live";
import { useDatabaseSteps, useMyDevices } from "@/admin/ops";
import { useAdminRole } from "@/admin/role";
import { setTestMode, useTestMode } from "@/admin/test-side";
import { messageOf } from "@/api/errors";
import { keys, queryClient } from "@/api/queries";
import { session, useSession } from "@/auth";
import { useAdminCalls } from "@/calls/api";
import { Avatar, Beside, BlueCard, Card, Confirm, Group, Load, Notice, Panel, Quiet, Row, Screen, Stack, T, Toggle, changed, open, say } from "@/next/kit";
import { setClosed, useAdminTeam, useClosedAdmin, useParts, useUse } from "@/next/api/settings";
import { flip, useFlips } from "./flip";
import { hoursLine } from "./hours-words";
import { timeOf } from "./parts";

/** More: every place that is not a tab, each with one fact. A problem stands on top, and only when there is one. */
export function More() {
  const { canWrite } = useAdminRole();
  const me = useSession((s) => s.me);
  const [out, setOut] = React.useState(false);
  const [see, setSee] = React.useState(false);
  const parts = useParts();
  const calls = useAdminCalls();
  const team = useAdminTeam(canWrite);
  const use = useUse();
  const system = useSystem();
  const steps = useDatabaseSteps();
  const closed = useClosedAdmin();
  const enquiries = useEnquiries();
  const cohorts = useCohorts();
  const devices = useMyDevices();
  const batches = useBatchesISee();
  const test = useTestMode() === "admin";

  const items = (parts.data ?? []).flatMap((g) => g.items);
  const off = items.filter((i) => i.state !== "unlocked").length;
  const shut = closed.data?.closed ?? null;
  const fill = [...(use.data?.fill ?? [])].filter((f) => f.id !== "emails").sort((a, b) => b.pct - a.pct)[0];
  const full = fill && fill.pct >= 80 ? fill : null;
  const wait = steps.data?.waiting ?? 0;
  const news = (enquiries.data?.items ?? []).filter((x) => !x.answered).length;
  const running = (cohorts.data?.items ?? []).filter((c) => c.status === "active").length;
  const seen = (batches.data ?? []).filter((b) => b.seen).length;
  const others = (devices.data?.lines ?? []).filter((d) => !d.current).length;
  const adminsN = (team.data?.items ?? []).filter((x) => !x.waiting).length;
  const keysN = (system.data?.keys ?? []).filter((x) => !x.revokedAt).length;

  const title = shut ? "The app is closed" : full ? full.id === "emails" ? "Emails are almost used up" : `Space for ${full.name.toLowerCase()} is almost full` : "More";
  return (
    <Screen title={title} back="/admin/home" testID="page-more" onRefresh={() => Promise.all([parts.refetch(), closed.refetch(), use.refetch(), steps.refetch()])}>
      {shut ? (
        <BlueCard tone="off" icon="lock" kind={`Since ${timeOf(shut.since)}`} lead={shut.message}>
          <Quiet icon="door" tone="problem" onPress={() => void setClosed({ closed: false }).then(() => changed("app.close"), (e: unknown) => say(messageOf(e)))} testID="more-open-again">
            Open again
          </Quiet>
        </BlueCard>
      ) : null}
      {test || full || wait ? (
        <Stack gap={8}>
          {test ? (
            <Notice tone="careful" icon="me" word="Turn off" onPress={() => void setTestMode(false)}>
              Test mode is on
            </Notice>
          ) : null}
          {full ? <NoticeTo to="/admin/storage">{`${full.name}: ${full.word} used`}</NoticeTo> : null}
          {wait ? <NoticeTo to="/admin/storage">{wait === 1 ? "1 thing is not switched on yet" : `${wait} things are not switched on yet`}</NoticeTo> : null}
        </Stack>
      ) : null}

      <Beside min={8}>
        <Tile to="/admin/enquiries" n={enquiries.data ? String(news) : ""} title={news === 1 ? "New enquiry" : "New enquiries"} id="enquiries" hot={news > 0} />
        <Tile to="/admin/batches" n={cohorts.data ? String(running) : ""} title={running === 1 ? "Running batch" : "Running batches"} id="batches" />
      </Beside>
      <Card pad={false} gap={0}>
        <Row flat grow={false} icon="certificate" title="Certificates and letters" sub="Give, send, take back" to="/admin/certificates" testID="more-certificates" />
        {canWrite ? <Row flat grow={false} icon="leave" title="Ended students" sub="Open again, or delete for good" to="/admin/remove" testID="more-ended" /> : null}
        <Row flat grow={false} icon="people" title="Batches I see" sub={batches.data ? `${seen} of ${batches.data.length}` : "Which batches show on my pages"} onPress={() => setSee(true)} testID="more-see" />
      </Card>

      <Group title="Settings">
        <Card pad={false} gap={0}>
          <Row flat grow={false} icon="eye" title="What students can open" sub={parts.data ? (off ? `${items.length - off} on, ${off} off` : "Everything is open") : "Switch a part on or off"} to="/admin/open" testID="more-open" />
          <Row flat grow={false} icon="link" title="Your website" sub="Seats left, price, start, contact" to="/admin/website" testID="more-website" />
          <Row flat grow={false} icon="clock" title="My hours" sub={calls.data?.ready ? hoursLine(calls.data.setup) : "When students can call you"} to="/admin/hours" testID="more-hours" />
          {canWrite ? <Row flat grow={false} icon="key" title="Admins" sub={adminsN ? (adminsN === 1 ? "Only you" : `${adminsN} people`) : "Who can enter this side"} to="/admin/admins" testID="more-admins" /> : null}
          <Row flat grow={false} icon="stamp" title="Certificate setup" sub="Who signs, and which kinds" to="/admin/certificates/setup" testID="more-cert-setup" />
          <Row flat grow={false} icon="me" title="See it as a student" sub={test ? "Test mode is on" : "Look around, or try it"} to="/admin/as-student" testID="more-as-student" />
          {canWrite ? <Row flat grow={false} icon="download" title="Storage and keys" sub={fill ? `${fill.pct} percent full. ${keysN === 1 ? "1 key" : `${keysN} keys`}` : "How full, and who has a key"} to="/admin/storage" testID="more-storage" /> : null}
          <Row flat grow={false} icon="device" title="This phone" sub={others ? `Look, text, PIN. Signed in on ${others} more` : "Look, text size, PIN, notices"} to="/settings" testID="more-phone" />
          <Row flat grow={false} icon="help" title="Help" sub="How things work" to="/help" testID="more-help" />
        </Card>
      </Group>
      {canWrite && !shut ? <Row icon="lock" title="Close the app" sub="For repairs. You can still enter" to="/admin/close" testID="more-close" /> : null}

      <Card pad={false} gap={0}>
        <Row flat lead={<Avatar name={me?.name ?? "VIBHA"} photo={(me as { photoUrl?: string | null } | null)?.photoUrl} />} title={me?.name ?? "Admin"} sub={me?.email ?? undefined} />
        <Row flat icon="leave" title="Log out" onPress={() => setOut(true)} testID="more-logout" />
      </Card>
      <LogOut open={out} onClose={() => setOut(false)} />
      <BatchesPanel open={see} onClose={() => setSee(false)} />
    </Screen>
  );
}

/** A line that leads to its page. */
function NoticeTo({ to, children }: { to: string; children: string }) {
  return (
    <Notice tone="careful" onPress={() => open(to)}>
      {children}
    </Notice>
  );
}


/** A count with its word: a place where people wait. */
function Tile({ to, n, title, id, hot }: { to: string; n: string; title: string; id: string; hot?: boolean }) {
  return (
    <Card to={to} gap={2} label={`${n} ${title}`} testID={`more-${id}`}>
      <T v="num" tone={hot ? "word" : "ink"} style={{ fontSize: 44, lineHeight: 46 }}>
        {n || " "}
      </T>
      <T v="bold">{title}</T>
    </Card>
  );
}

export function LogOut({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Confirm open={open} onClose={onClose} title="Log out?" yes="Log out" no="Stay" onYes={() => session.signOut().then(() => true)}>
      You need your email and password to come back.
    </Confirm>
  );
}

function BatchesPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const q = useBatchesISee();
  const over = useFlips<boolean>();
  const { canWrite } = useAdminRole();
  const flipOne = (b: Batch) => {
    const key = `batch-${b.id}`;
    const now = over(key, b.seen);
    flip({
      key,
      from: now,
      to: !now,
      word: now ? `${b.name} is hidden` : `${b.name} shows again`,
      note: "Only on your own pages",
      changes: "batch.change",
      run: () => liveCalls.setBatchSeen(b.id, !now),
      keep: () => queryClient.setQueryData<Batch[]>(keys.admin("batches-i-see"), (l) => l?.map((x) => (x.id === b.id ? { ...x, seen: !now } : x))),
    });
  };
  return (
    <Panel open={open} onClose={onClose} title="Batches I see">
      <T tone="soft">A hidden batch leaves your lists and counts. Nothing changes for its students.</T>
      <Load q={q} what="the batches" n={3} empty={<T>No batches yet.</T>}>
        {(list) => list.map((b) => <Row key={b.id} icon="people" title={b.name} sub={b.ended ? "Ended" : "Running"} end={<Toggle on={over(`batch-${b.id}`, b.seen)} off={!canWrite} onChange={() => flipOne(b)} label={`Show ${b.name}`} testID={`see-${b.id}`} />} />)}
      </Load>
    </Panel>
  );
}

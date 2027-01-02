import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { notificationListView } from "@/api/adapt-learn";
import type { AppTarget, MessageBlock, MessageSpan, NotificationList, NotificationRow } from "@/api/contract";
import { useMorePages } from "@/api/more-pages";
import { keys, qo, queryClient, useNotification, useNotifications } from "@/api/queries";
import { useSession, api } from "@/auth";
import { openLink } from "@/lib/open";
import { hrefFor } from "@/nav/targets";
import { aboutHref } from "@/next/api/records";
import { useGone, useTodayNow, wayOf, type Card as TodayCard, type TodayData } from "@/next/api/today";
import { Button, Card, Empty, later, Load, open, Quiet, Round, Row, Rows, Screen, Skeleton, Stack, T, useLook, type IconName } from "@/next/kit";
import { timeWords } from "@/next/kit/date";
import { noticeHref as waitingHref } from "@/next/nav/links";
import { Acts, useDecide } from "./decide";
import { iconOfKind, Word } from "./record";
import { ago, cap, clockOf, dayOf, groupOf, near } from "./words";

/** Where a notice of Kavya leads. A doubt or a concern opens where he answers it, never the page students see. */
export function noticeHref(t: AppTarget | null | undefined): string | null {
  if (!t) return null;
  const web = t.web ?? "";
  if (web.startsWith("/admin/")) return waitingHref(web);
  if (t.screen === "doubt") return waitingHref(`/admin/doubt/${encodeURIComponent(t.doubtId)}`);
  const own = t.screen === "notification" || t.screen === "notifications" ? null : hrefFor(t);
  return own ? waitingHref(own) : null;
}
const iconOf = (n: NotificationRow): IconName => {
  const web = n.target.web ?? "";
  if (/kind=paper|paper/.test(web)) return "paper";
  if (/concern/.test(web)) return "lock";
  if (/leave|requests/.test(web)) return "leave";
  if (/online/.test(web)) return "video";
  if (/enquir/.test(web)) return "star";
  if (/emails/.test(web)) return "mail";
  if (/opd|clinic/.test(web)) return "clinic";
  if (/session/.test(web)) return "people";
  if (n.type === "certificate" || n.type === "achievement") return "certificate";
  return n.target.screen === "doubt" || n.target.screen === "doubts" ? "message" : "bell";
};

const NONE: NotificationList = { items: [], nextCursor: null, unread: 0 };
/** What happened while he was away: one list, newest first. A tap opens the thing itself, also when it was answered long ago. */
export function Notices() {
  const q = useNotifications();
  const m = useMorePages(q.data ?? NONE, async (cursor) => notificationListView(await api.get<unknown>("/notifications", { query: { limit: 50, cursor } })));
  const admin = useSession((s) => s.me?.role === "admin" || s.me?.role === "view_admin");
  const d = useTodayNow().data;
  const unread = q.data?.unread ?? 0;
  const now = new Date(q.dataUpdatedAt || 0).toISOString();
  const today = dayOf(now);
  const readAll = () => {
    const was = queryClient.getQueryData<NotificationList>(keys.notifications);
    const at = new Date().toISOString();
    later({
      policy: "notices.read",
      word: "All marked as read",
      run: () => api.post("/notifications/read-all"),
      show: () => queryClient.setQueryData<NotificationList>(keys.notifications, (l) => (l ? { ...l, unread: 0, items: l.items.map((n) => (n.readAt ? n : { ...n, readAt: at })) } : l)),
      back: () => queryClient.setQueryData(keys.notifications, was),
      changes: "notice.read",
    });
  };
  if (!q.data)
    return (
      <Screen title="Notices" back testID="notices">
        <Load q={q} what="the notices" skeleton={<Skeleton kind="rows" n={6} />}>
          {() => null}
        </Load>
      </Screen>
    );
  return (
    <Screen
      title="Notices"
      under={unread ? `${unread} new` : undefined}
      back
      testID="notices"
      side={unread ? <Round icon="check" label="Mark all as read" onPress={readAll} testID="read-all" /> : undefined}
      onRefresh={() => q.refetch()}
      list={
        <Rows
          data={m.items}
          keyOf={(n) => n.id}
          group={(n) => groupOf(n.createdAt, today)}
          onEnd={() => (m.more && !m.busy && !m.error ? void m.loadMore() : undefined)}
          row={(n) => <NoticeRow n={n} now={now} d={d} />}
          empty={
            <Empty title="Nothing new">
              {admin ? "Papers, leaves, calls and enquiries ring here at any hour." : "Messages from Kavya and answers to your doubts come here."}
            </Empty>
          }
        />
      }
      strip={m.error ? <Quiet icon="refresh" onPress={() => void m.loadMore()}>{`${m.error} Try again`}</Quiet> : undefined}
    />
  );
}

/** These are answered right here. The others have more to read or to choose: a tap opens them. */
const HERE: readonly string[] = ["leave", "dayChange", "online", "paper", "letter"];
/** Who and what, and at the right how it stands. Only what still waits has buttons: its main one and one other. */
function NoticeRow({ n, now, d }: { n: NotificationRow; now: string; d: TodayData | undefined }) {
  const items = n.about?.items ?? [];
  const one = items.length === 1 ? items[0]! : null;
  // Answered a moment ago on this phone: the server's list says it a little later.
  const gone = useGone(one?.key ?? "");
  const way = gone && one ? wayOf(one.key) : null;
  const card = one?.state === "waiting" && !gone && HERE.includes(one.kind) ? d?.cards.find((c) => c.key === one.key) : undefined;
  const open1 = items.filter((x) => x.state === "waiting").length;
  const state = way === "yes" || way === "no" ? way : one ? one.state : "yes";
  const word = way === "yes" ? "Accepted" : way === "no" ? (one?.kind === "paper" ? "Sent back" : "Declined") : one ? (one.state === "waiting" ? null : one.word) : items.length && !open1 ? "Done" : null;
  const title = n.about?.title ?? n.title;
  const sub = n.about?.title ? n.about.sub : n.body;
  const when = cap(ago(n.createdAt, now));
  const tap = () => {
    // Opening it marks it as read, on the server too.
    if (!n.readAt) void queryClient.fetchQuery(qo.notification(n.id)).then(() => Promise.all([queryClient.invalidateQueries({ queryKey: keys.notifications }), queryClient.invalidateQueries({ queryKey: keys.me })])).catch(() => undefined);
    const own = `/notification/${encodeURIComponent(n.id)}`;
    // Without a word of what it is about: an address when it is a page of its own, never a list that may be empty by now.
    open(aboutHref(n.id, one && gone ? { title: null, sub: null, items: [{ ...one, state: "yes" }] } : n.about) ?? (n.about ? own : (noticeHref(n.target) ?? own)));
  };
  const row = (
    <Row
      icon={one ? iconOfKind(one.kind) : items[0] ? iconOfKind(items[0].kind) : iconOf(n)}
      tone={n.readAt ? "soft" : undefined}
      title={<T v={n.readAt ? "lead" : "bold"}>{title}</T>}
      label={[n.readAt ? "" : "New", title, sub, word, when].filter(Boolean).join(". ")}
      sub={sub || undefined}
      more={<T v="small">{when}</T>}
      end={
        word || !n.readAt ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            {word ? <Word state={state}>{word}</Word> : null}
            {n.readAt ? null : <Dot />}
          </View>
        ) : undefined
      }
      onPress={tap}
      grow={false}
      testID={`notice-${n.id}`}
    />
  );
  if (!card || !d?.canWrite) return row;
  return (
    <View style={{ gap: 6 }}>
      {row}
      <Answer key={card.key} c={card} d={d} />
    </View>
  );
}
function Dot() {
  const { c } = useLook();
  return <View testID="unread-dot" style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c.word }} />;
}
function Answer({ c, d }: { c: TodayCard; d: TodayData }) {
  const x = useDecide(c, d, () => undefined);
  const no = x.second.find((a) => a.id === "decline" || a.id === "sendBack") ?? x.more.find((a) => a.id === "decline" || a.id === "sendBack");
  return (
    <>
      <Acts x={{ ...x, second: no ? [no] : [] }} soft />
      {x.panels}
    </>
  );
}

/** One notice: the whole message, and one button to what it is about. */
export function OneNotice() {
  const p = useLocalSearchParams<{ id: string }>();
  const q = useNotification(String(p.id ?? ""));
  const n = q.data;
  const seen = n?.id;
  React.useEffect(() => {
    if (!seen) return;
    void queryClient.invalidateQueries({ queryKey: keys.notifications });
    void queryClient.invalidateQueries({ queryKey: keys.me });
  }, [seen]);
  // What it was about is deleted: its words stay, without a button that leads nowhere.
  const gone = n?.about?.items.length === 0;
  const to = n && !gone ? (aboutHref(n.id, n.about) ?? noticeHref(n.target)) : null;
  return (
    <Screen
      title={n?.title ?? "Notice"}
      back="/notifications"
      testID="notice"
      under={n ? `${n.from}, ${near(dayOf(n.createdAt), dayOf(new Date(q.dataUpdatedAt).toISOString()))} at ${timeWords(clockOf(n.createdAt))}` : undefined}
      dock={
        to ? (
          <Button icon="next" onPress={() => open(to)} testID="notice-open">
            Open it
          </Button>
        ) : undefined
      }
    >
      <Load q={q} what="this notice" skeleton={<Skeleton kind="text" />}>
        {(x) => (
          <Stack>
            <Card>
              <Stack gap={12}>{x.content.length ? x.content.map((b, i) => <BlockView key={i} b={b} />) : <T v="read">{x.body}</T>}</Stack>
            </Card>
            {gone ? <T tone="soft">This is not here any more. Nothing is left to do.</T> : null}
            {(to || gone ? [] : x.links).map((l, i) => {
              const at = noticeHref(l.target);
              return <Row key={i} icon="link" title={l.label} onPress={() => (at ? open(at) : l.url ? void openLink(l.url) : undefined)} grow={false} />;
            })}
          </Stack>
        )}
      </Load>
    </Screen>
  );
}

function BlockView({ b }: { b: MessageBlock }) {
  if (b.t === "p" || b.t === "h")
    return (
      <T v={b.t === "h" ? "h3" : "read"}>
        <Spans s={b.spans} />
      </T>
    );
  return (
    <View style={{ gap: 6 }}>
      {b.items.map((s, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 10 }}>
          <T v="readBold" tone="word">
            {b.t === "ol" ? `${i + 1}` : "•"}
          </T>
          <T v="read" flex>
            <Spans s={s} />
          </T>
        </View>
      ))}
    </View>
  );
}
function Spans({ s }: { s: MessageSpan[] }) {
  return (
    <>
      {s.map((x, i) => {
        const to = x.link ? noticeHref(x.link.target) : null;
        const press = to ? () => open(to) : x.link?.url ? () => void openLink(x.link!.url!) : undefined;
        return (
          <T key={i} v={x.bold ? "readBold" : x.italic ? "readItalic" : "read"} tone={press ? "word" : undefined} onPress={press} accessibilityRole={press ? "link" : undefined} style={press ? { textDecorationLine: "underline" } : undefined}>
            {x.text}
          </T>
        );
      })}
    </>
  );
}

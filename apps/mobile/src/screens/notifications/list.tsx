import { SochSpot } from "@/soch";
import { useQueryClient } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { Award, Bell, BellRing, Mail, Medal, MessageCircleQuestionMark, SlidersHorizontal } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { NotificationList, NotificationRow, ReadAllResult } from "@/api/contract";
import { notificationListView } from "@/api/adapt-learn";
import { ApiFailure } from "@/api/errors";
import { go, pushOnce } from "@/api/prefetch";
import { queueWrite } from "@/api/queued";
import { keys, useNotifications } from "@/api/queries";
import { api } from "@/auth";
import { FieldCard, Jyo, Label, QuietEmpty, Row, RowsSkeleton, Screen, screenList } from "@/ds";
import { MoreButton, useMorePages } from "@/ds/more";
import { toast } from "@/ds/toast";
import { Group, IconPatch, Load } from "@/screens/me/parts";
import { layout, space, useTheme, type Area } from "@/theme";
import { clockOf, daysBetween, inIndia, indiaDayOf, shortDate, todayIST } from "@/clinic/logic";

/** "12:40 pm", "Yesterday", "12 Nov": India days and time, the app's one rule ("India time" added on a phone abroad). */
export function when(iso: string | null | undefined, now = Date.now()): string {
  const day = indiaDayOf(iso);
  if (!day) return "";
  const days = daysBetween(day, todayIST(now));
  if (days <= 0) return inIndia(clockOf(iso), now);
  if (days === 1) return "Yesterday";
  return shortDate(day);
}

/** Today, This week (the last 7 days) or Earlier, by India days. */
export function dayGroup(iso: string | null | undefined, now = Date.now()): "Today" | "This week" | "Earlier" {
  const day = indiaDayOf(iso);
  if (!day) return "Earlier";
  const days = daysBetween(day, todayIST(now));
  if (days <= 0) return "Today";
  if (days < 7) return "This week";
  return "Earlier";
}

const KIND: Record<string, { icon: typeof Bell; area: Area }> = {
  message: { icon: Mail, area: "learn" },
  nudge: { icon: BellRing, area: "home" },
  achievement: { icon: Medal, area: "me" },
  certificate: { icon: Award, area: "me" },
  doubt: { icon: MessageCircleQuestionMark, area: "library" },
};

/** The rows under Today, This week and Earlier headings (newest first, as the server sends them). */
export function NotificationGroups({ items, now }: { items: NotificationRow[]; now: number }) {
  const groups = (["Today", "This week", "Earlier"] as const).map((g) => ({ g, rows: items.filter((n) => dayGroup(n.createdAt, now) === g) })).filter((x) => x.rows.length);
  return (
    <>
      {groups.map(({ g, rows }) => (
        <NotificationRows key={g} title={g} items={rows} />
      ))}
    </>
  );
}

/** One notification row. */
function NotificationLine({ n }: { n: NotificationRow }) {
  const k = KIND[n.type] ?? { icon: Bell, area: "me" as const };
  return <Row testID={`notification-${n.id}`} unread={!n.readAt} title={n.title} meta={n.body} icon={<IconPatch icon={k.icon} area={k.area} size={36} />} trailing={when(n.createdAt)} chevron={false} onPress={() => go(`/notification/${encodeURIComponent(n.id)}`)} accessibilityLabel={`${n.readAt ? "" : "Unread. "}${n.title}. ${n.body}`} />;
}

export function NotificationRows({ items, title }: { items: NotificationRow[]; title?: string }) {
  return (
    <Group title={title}>
      {items.map((n) => (
        <NotificationLine key={n.id} n={n} />
      ))}
    </Group>
  );
}

/** A line of the virtualised list: a day heading, or a row on its group's stone (first and last round the stone's corners). */
type Line = { k: "head"; key: string; title: string; first: boolean } | { k: "row"; key: string; n: NotificationRow; first: boolean; last: boolean };

/** Today, This week and Earlier, flattened for the list. */
export function notificationLines(items: NotificationRow[], now: number): Line[] {
  const out: Line[] = [];
  for (const g of ["Today", "This week", "Earlier"] as const) {
    const rows = items.filter((n) => dayGroup(n.createdAt, now) === g);
    if (!rows.length) continue;
    out.push({ k: "head", key: `head-${g}`, title: g, first: !out.length });
    rows.forEach((n, i) => out.push({ k: "row", key: n.id, n, first: i === 0, last: i === rows.length - 1 }));
  }
  return out;
}

function LineView({ x }: { x: Line }) {
  const c = useTheme();
  if (x.k === "head")
    return (
      <View style={{ paddingTop: x.first ? 0 : space[5], paddingBottom: space[2] }}>
        <Label>{x.title}</Label>
      </View>
    );
  // The same stone as Group: card colour, 26px corners, rows inset, hairlines between.
  return (
    <View style={{ backgroundColor: c.card, paddingHorizontal: space[4], paddingTop: x.first ? space[1] : 0, paddingBottom: x.last ? space[1] : 0, borderTopLeftRadius: x.first ? layout.radiusLg : 0, borderTopRightRadius: x.first ? layout.radiusLg : 0, borderBottomLeftRadius: x.last ? layout.radiusLg : 0, borderBottomRightRadius: x.last ? layout.radiusLg : 0 }}>
      <View style={x.first ? null : { borderTopWidth: 1, borderColor: c.hairline }}>
        <NotificationLine n={x.n} />
      </View>
    </View>
  );
}

const NO_PAGE: NotificationList = { items: [], nextCursor: null, unread: 0 };

/**
 * Notifications: newest first under Today, This week and Earlier; a dot and a
 * bold title when unread. The count of unread sits on the field with the one
 * action, Mark all read. The last row opens what you get notified about.
 */
export function NotificationsScreen() {
  const qc = useQueryClient();
  const q = useNotifications();
  const [busy, setBusy] = React.useState(false);
  const readAll = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await api.post<ReadAllResult>("/notifications/read-all");
      await Promise.all([qc.invalidateQueries({ queryKey: keys.notifications }), qc.invalidateQueries({ queryKey: keys.me })]);
    } catch (e) {
      if (e instanceof ApiFailure && e.code === "network") {
        // Offline: mark them read here now, and tell the server when the internet is back.
        const at = new Date().toISOString();
        qc.setQueryData<NotificationList>(keys.notifications, (l) => (l ? { ...l, unread: 0, items: l.items.map((n) => (n.readAt ? n : { ...n, readAt: at })) } : l));
        void queueWrite({ method: "POST", path: "/notifications/read-all", body: { until: new Date(api.serverNow()).toISOString() }, scope: "read-all" })
          .then(() => Promise.all([qc.invalidateQueries({ queryKey: keys.notifications }), qc.invalidateQueries({ queryKey: keys.me })]))
          .catch(() => undefined);
      } else toast.show("Could not mark them read. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const unread = q.data?.unread ?? 0;
  const [now] = React.useState(() => Date.now());
  // Every notification, 50 at a time, under the day headings; "Show older" brings the next 50 into them.
  const m = useMorePages(q.data ?? NO_PAGE, async (cursor) => notificationListView(await api.get<unknown>("/notifications", { query: { limit: 50, cursor } })));
  const lines = React.useMemo(() => notificationLines(m.items, now), [m.items, now]);
  const settings = (
    <Group>
      <Row testID="notifications-settings" title="Choose what you get" meta="Messages, doubt answers, badges, a daily reminder" icon={<IconPatch icon={SlidersHorizontal} area="me" size={36} />} onPress={() => pushOnce("/notification-settings")} />
    </Group>
  );
  const has = !!q.data?.items.length;
  // The rows are one virtualised list: only the rows on screen are drawn, however many pages are open.
  const list = screenList<Line>({
    data: has ? lines : [],
    keyOf: (x) => x.key,
    typeOf: (x) => x.k,
    render: (x) => <LineView x={x} />,
    after: (
      <>
        {has ? <MoreButton more={m.more} busy={m.busy} error={m.error} onPress={() => void m.loadMore()} testID="notifications-more" /> : null}
        {settings}
      </>
    ),
  });
  return (
    <Screen
      testID="notifications"
      title="Notifications"
      lead={q.data ? (unread ? undefined : "You are all caught up.") : undefined}
      gap={space[5]}
      onRefresh={() => void q.refetch()}
      refreshing={q.isRefetching}
      list={list}
      field={unread ? <FieldCard testID="notifications-unread" live title={`${unread} unread`} meta="Open one to read it" action={{ label: busy ? "Marking" : "Mark all read", onPress: () => void readAll(), testID: "read-all" }} /> : undefined}
    >
      <Stack.Screen options={{ title: "", headerRight: undefined }} />
      {has ? null : (
        <Load q={q} what="your notifications" skeleton={<RowsSkeleton rows={5} />}>
          {() => <QuietEmpty testID="notifications-empty" title="Nothing new" body="Messages from the school and answers to your doubts show up here." art={<SochSpot place="clear" size={88} fallback={<Jyo pose="resting" size={56} />} />} />}
        </Load>
      )}
    </Screen>
  );
}

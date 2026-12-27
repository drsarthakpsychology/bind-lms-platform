import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { AppTarget, MessageBlock, MessageSpan, NotificationList, NotificationRow } from "@/api/contract";
import { keys, qo, queryClient, useNotification, useNotifications } from "@/api/queries";
import { useSession, api } from "@/auth";
import { openLink } from "@/lib/open";
import { hrefFor } from "@/nav/targets";
import { Badge, Button, Card, Empty, later, Load, open, Quiet, Row, Rows, Screen, Skeleton, Stack, T, type IconName } from "@/next/kit";
import { timeWords } from "@/next/kit/date";
import { noticeHref as waitingHref } from "@/next/nav/links";
import { ago, cap, clockOf, dayOf, near } from "./words";

/** Where an older notice of Kavya leads: to the card itself. Papers open as the list: after each answer it is there again. */
const CARD: [RegExp, string][] = [
  [/^\/admin\/clinic\/requests/, "/admin/queue"],
  [/^\/admin\/clinic\/(opd-board\/)?papers/, "/admin/waiting?kind=paper"],
  [/^\/admin\/(clinic\/)?calls/, "/admin/queue?kind=call"],
  [/^\/admin\/course-requests/, "/admin/queue?kind=letter"],
  [/^\/admin\/removal/, "/admin/queue?kind=deletion"],
  [/^\/admin\/wall-reports/, "/admin/queue?kind=doubtReport"],
];
export function noticeHref(t: AppTarget | null | undefined): string | null {
  if (!t) return null;
  const web = t.web ?? "";
  for (const [from, to] of CARD) if (from.test(web)) return to;
  if (web.startsWith("/admin/")) return waitingHref(web);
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

/** What happened while he was away. A tap opens the thing itself. */
export function Notices() {
  const q = useNotifications();
  const admin = useSession((s) => s.me?.role === "admin" || s.me?.role === "view_admin");
  const unread = q.data?.unread ?? 0;
  const now = new Date(q.dataUpdatedAt || 0).toISOString();
  const today = dayOf(now);
  const readAll = () => {
    const was = queryClient.getQueryData<NotificationList>(keys.notifications);
    const at = new Date().toISOString();
    later({
      word: "All marked as read",
      run: () => api.post("/notifications/read-all"),
      show: () => queryClient.setQueryData<NotificationList>(keys.notifications, (l) => (l ? { ...l, unread: 0, items: l.items.map((n) => (n.readAt ? n : { ...n, readAt: at })) } : l)),
      back: () => queryClient.setQueryData(keys.notifications, was),
      changes: "notice.read",
    });
  };
  const tap = (n: NotificationRow) => {
    const to = noticeHref(n.target);
    // Opening it marks it as read, on the server too.
    if (!n.readAt) void queryClient.fetchQuery(qo.notification(n.id)).then(() => Promise.all([queryClient.invalidateQueries({ queryKey: keys.notifications }), queryClient.invalidateQueries({ queryKey: keys.me })])).catch(() => undefined);
    open(to ?? `/notification/${encodeURIComponent(n.id)}`);
  };
  const group = (n?: NotificationRow) => {
    if (!n) return "";
    const day = dayOf(n.createdAt);
    if (day === today) return "Today";
    return near(day, today) === "yesterday" ? "Yesterday" : "Earlier";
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
      title={unread ? `${unread} new` : "Notices"}
      back
      testID="notices"
      onRefresh={() => q.refetch()}
      list={
        <Rows
          data={q.data.items}
          keyOf={(n) => n.id}
          group={group}
          head={
            unread ? (
              <Quiet icon="check" onPress={readAll} testID="read-all">
                Mark all as read
              </Quiet>
            ) : null
          }
          row={(n) => (
            <Row
              icon={iconOf(n)}
              title={n.title}
              label={`${n.readAt ? "" : "New. "}${n.title}. ${n.body}`}
              sub={n.body}
              more={
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                  {n.readAt ? null : (
                    <Badge tone="word" icon="bell">
                      New
                    </Badge>
                  )}
                  <T v="small">{cap(ago(n.createdAt, now))}</T>
                </View>
              }
              onPress={() => tap(n)}
              grow={false}
              testID={`notice-${n.id}`}
            />
          )}
          empty={
            <Empty title="Nothing new">
              {admin ? "Papers, leaves, calls and enquiries ring here at any hour." : "Messages from Kavya and answers to your doubts come here."}
            </Empty>
          }
        />
      }
    />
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
  const to = n ? noticeHref(n.target) : null;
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
            {x.links.map((l, i) => {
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

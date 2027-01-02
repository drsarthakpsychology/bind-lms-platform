import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { notificationListView } from "@/api/adapt-learn";
import type { AppTarget, MessageBlock, MessageSpan, NotificationDetail, NotificationList, NotificationRow } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { useMorePages } from "@/api/more-pages";
import { keys, queryClient, useNotification, useNotifications } from "@/api/queries";
import { queueWrite } from "@/api/queued";
import { api } from "@/auth";
import { daysBetween, indiaDayOf, todayIST } from "@/clinic/logic";
import { openLink, openWebsite } from "@/lib/open";
import { hrefFor } from "@/nav/targets";
import { changed } from "@/next/connections";
import { Button, Empty, Facts, Load, open, Press, Quiet, Round, Row, Rows, say, Screen, Stack, T, useLook, type IconName } from "@/next/kit";
import { nextHref } from "@/next/nav/links";
import { clockAt, dayMonth } from "./logic";

const ICON: Record<string, IconName> = { message: "message", nudge: "late", achievement: "star", certificate: "certificate", doubt: "help", clinic: "clinic", reminder: "clock" };
/** The drawing says what it is about; the server's kinds are few, so its page helps. */
function iconOf(n: NotificationRow): IconName {
  const href = to(n.target) ?? "";
  if (/paper|case/.test(href)) return "paper";
  if (/clinic|opd/.test(href)) return "clinic";
  if (/doubt|conversation/.test(href)) return "help";
  if (/lecture|assignment|course/.test(href)) return "book";
  return ICON[n.type] ?? "bell";
}
function to(t: AppTarget | null | undefined): string | null {
  try {
    const h = t ? hrefFor(t) : null;
    return h ? nextHref(h) : null;
  } catch {
    return null;
  }
}
const groupOf = (n: NotificationRow, now: number): string => {
  const d = indiaDayOf(n.createdAt);
  const days = d ? daysBetween(d, todayIST(now)) : 99;
  return days <= 0 ? "Today" : days === 1 ? "Yesterday" : days < 7 ? "This week" : "Earlier";
};
const whenOf = (iso: string, now: number): string => {
  const d = indiaDayOf(iso);
  if (!d) return "";
  const days = daysBetween(d, todayIST(now));
  return days <= 0 ? clockAt(iso) : days === 1 ? "Yesterday" : dayMonth(d);
};

const NONE: NotificationList = { items: [], nextCursor: null, unread: 0 };
/** What happened while they were away, newest first. */
export function Notices() {
  const q = useNotifications();
  const { c } = useLook();
  const [now] = React.useState(() => Date.now());
  const m = useMorePages(q.data ?? NONE, async (cursor) => notificationListView(await api.get<unknown>("/notifications", { query: { limit: 50, cursor } })));
  const unread = q.data?.unread ?? 0;
  const readAll = () => {
    const at = new Date().toISOString();
    queryClient.setQueryData<NotificationList>(keys.notifications, (l) => (l ? { ...l, unread: 0, items: l.items.map((n) => (n.readAt ? n : { ...n, readAt: at })) } : l));
    void queueWrite({ method: "POST", path: "/notifications/read-all", body: { until: new Date(api.serverNow()).toISOString() }, scope: "read-all" }).then(
      () => changed("notice.read"),
      () => {
        say("That did not go through. Try again");
        changed("notice.read");
      },
    );
  };
  const title = unread ? `${unread} new ${unread === 1 ? "notice" : "notices"}` : "Notices";
  const side = unread ? (
    <Press onPress={readAll} label="Read all" testID="read-all" style={{ justifyContent: "center", paddingHorizontal: 10 }}>
      <T v="bold" tone="word">
        Read all
      </T>
    </Press>
  ) : <Round icon="settings" label="Which notices I get" onPress={() => open("/notification-settings")} testID="notice-settings" />;
  if (!q.data?.items.length)
    return (
      <Screen title={title} back side={side} onRefresh={q.refetch} testID="notices">
        <Load q={q} what="your notices" empty={<Empty title="Nothing new">Changes to your OPD, answers and messages from Kavya come here.</Empty>} isEmpty={(d) => !d.items.length}>
          {() => null}
        </Load>
      </Screen>
    );
  return (
    <Screen
      title={title}
      back
      side={side}
      onRefresh={q.refetch}
      testID="notices"
      list={
        <Rows
          data={m.items}
          keyOf={(n) => n.id}
          group={(n) => groupOf(n, now)}
          onEnd={() => (m.more && !m.busy && !m.error ? void m.loadMore() : undefined)}
          row={(n) => (
            <Row
              icon={iconOf(n)}
              tone={n.readAt ? "soft" : undefined}
              title={<T v={n.readAt ? "lead" : "bold"}>{n.title}</T>}
              end={n.readAt ? undefined : <View style={{ width: 10, height: 10, borderRadius: 3, marginRight: 6, backgroundColor: c.word }} />}
              sub={shortOf(n.body)}
              more={<T v="small">{whenOf(n.createdAt, now)}</T>}
              label={`${n.readAt ? "" : "New. "}${n.title}. ${n.body}. ${whenOf(n.createdAt, now)}`}
              to={`/notification/${encodeURIComponent(n.id)}`}
              testID={`notice-${n.id}`}
            />
          )}
        />
      }
      strip={m.error ? <Quiet icon="refresh" onPress={() => void m.loadMore()}>{`${m.error} Try again`}</Quiet> : undefined}
    />
  );
}
/** The first words of a long message, ended at a word. The whole of it is on its page. */
function shortOf(body: string): string {
  const t = body.replace(/\s+/g, " ").trim();
  if (t.length <= 110) return t;
  const cut = t.slice(0, 104);
  return `${cut.slice(0, Math.max(60, cut.lastIndexOf(" ")))} and more`;
}

/** Kavya asked for it: the tap tells him. */
async function haveRead(id: string): Promise<boolean> {
  try {
    const r = await api.post<{ readAt?: string }>(`/notifications/${encodeURIComponent(id)}/have-read`);
    queryClient.setQueryData<NotificationDetail>(keys.notification(id), (old) => (old ? { ...old, haveRead: { asked: true, at: r?.readAt ?? new Date().toISOString() } } : old));
    changed("notice.read");
    return true;
  } catch (e) {
    say(messageOf(e));
    return false;
  }
}

/** One notice, whole, with the one thing to do next. */
export function OneNotice() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useNotification(String(id));
  const n = q.data;
  // Reading it marks it: the bell and the list follow.
  const read = n?.id;
  React.useEffect(() => {
    if (read) changed("notice.read");
  }, [read]);
  const link = n?.links.find((x) => x.target || x.url);
  const own = n && n.target.screen !== "notification" ? to(n.target) : null;
  const href = to(link?.target) ?? own;
  const go = href ? () => open(href) : link?.url ? () => void openLink(link.url!) : null;
  const [now] = React.useState(() => Date.now());
  return (
    <Screen title={n?.title ?? "Notice"} back="/notifications" under={n ? `${n.from ? `${n.from}, ` : ""}${whenOf(n.createdAt, now)}` : undefined} dock={go ? <Button icon="next" onPress={go} testID="notice-go">{link?.label || "Open"}</Button> : undefined} testID="notice">
      <Load q={q} what="this notice" skeleton="text">
        {(d) => (
          <Stack gap={18}>
            <Words blocks={d.content.length ? d.content : [{ t: "p", spans: [{ text: d.body }] }]} />
            {d.haveRead ? (
              d.haveRead.at ? (
                <Facts items={[{ icon: "check", tone: "good", text: "You said that you have read it" }]} />
              ) : (
                <Button icon="check" soft={!!go} needsNet done="Thank you" onPress={() => haveRead(d.id)} testID="notice-have-read">
                  I have read it
                </Button>
              )
            ) : null}
          </Stack>
        )}
      </Load>
    </Screen>
  );
}
function Spans({ spans }: { spans: MessageSpan[] }) {
  return (
    <>
      {spans.map((s, i) => {
        const l = s.link;
        const href = to(l?.target);
        return (
          <T key={i} v={s.bold ? "readBold" : s.italic ? "readItalic" : "read"} tone={l ? "word" : undefined} accessibilityRole={l ? "link" : undefined} style={l ? { textDecorationLine: "underline" } : undefined} onPress={l ? () => (href ? open(href) : l.url ? void openLink(l.url) : l.target?.web ? openWebsite(l.target.web) : undefined) : undefined}>
            {s.text}
          </T>
        );
      })}
    </>
  );
}
function Words({ blocks }: { blocks: MessageBlock[] }) {
  return (
    <Stack gap={14}>
      {blocks.map((b, i) =>
        b.t === "h" ? (
          <T key={i} v="h2">
            {b.spans.map((s) => s.text).join("")}
          </T>
        ) : b.t === "p" ? (
          <T key={i} v="read">
            <Spans spans={b.spans} />
          </T>
        ) : (
          <Stack key={i} gap={6}>
            {b.items.map((x, k) => (
              <View key={k} style={{ flexDirection: "row", gap: 10 }}>
                <T v="read" tone="soft">
                  {b.t === "ol" ? `${k + 1}.` : "•"}
                </T>
                <T v="read" flex>
                  <Spans spans={x} />
                </T>
              </View>
            ))}
          </Stack>
        ),
      )}
    </Stack>
  );
}

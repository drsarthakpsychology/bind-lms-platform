import { useQueryClient } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { CircleHelp, Heart, Lightbulb, MessageCircle, MoreHorizontal, PartyPopper, Pin, Plus, TriangleAlert } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import Animated from "react-native-reanimated";

import type { Conduct, WallFeed, WallPostItem, WallReactionKey, WallReplyItem } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { mapWallKeys, useWall, wallApi } from "@/api/map-wall";
import { queueWrite } from "@/api/queued";
import { Button, Field, IconButton, Jyo, QuietEmpty, RowsSkeleton, Screen, screenList, Sheet, SwitchRow, T } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { Press, RollingNumber, StaggerList, Stamp, presets } from "@/motion";
import { Load } from "@/screens/me/parts";
import { when } from "@/screens/notifications/list";
import { useConductGate } from "./conduct";
import { fonts, layout, space, useTheme } from "@/theme";

/**
 * The class wall (the website's /wall): posts from your batch, newest first
 * with the pinned one on top. Post with or without your name; nobody's name
 * is ever shown, only Faculty, Anonymous or Cohort member. Reactions, not
 * votes. Every change shows at once and is put back if the server says no.
 */

export const REACTIONS: { key: WallReactionKey; label: string; Icon: typeof Heart }[] = [
  { key: "heart", label: "Heart", Icon: Heart },
  { key: "insight", label: "Insight", Icon: Lightbulb },
  { key: "question", label: "Question", Icon: CircleHelp },
  { key: "applause", label: "Applause", Icon: PartyPopper },
  { key: "worry", label: "Worry", Icon: TriangleAlert },
];

const who = (x: { isFaculty: boolean; isAnonymous: boolean }) => (x.isFaculty ? "Faculty" : x.isAnonymous ? "Anonymous" : "Cohort member");

/** Flip one reaction in the cached feed (used for the instant change and to put it back). */
export function flipReaction(feed: WallFeed, target: { postId?: string; replyId?: string }, key: WallReactionKey): WallFeed {
  const flip = <I extends WallReplyItem>(item: I): I => {
    const had = item.mine.includes(key);
    return { ...item, mine: had ? item.mine.filter((k) => k !== key) : [...item.mine, key], reactions: { ...item.reactions, [key]: Math.max(0, (item.reactions[key] ?? 0) + (had ? -1 : 1)) } };
  };
  return {
    ...feed,
    posts: feed.posts.map((p) => (target.postId === p.id ? flip(p) : target.replyId ? { ...p, replies: p.replies.map((r) => (r.id === target.replyId ? flip(r) : r)) } : p)),
  };
}

function ReactionChip({ k, count, mine, onPress }: { k: (typeof REACTIONS)[number]; count: number; mine: boolean; onPress: () => void }) {
  const c = useTheme();
  // The icon lands like a stamp each time you add this reaction.
  const [pop, setPop] = React.useState(0);
  return (
    <Press
      testID={`react-${k.key}`}
      onPress={() => {
        if (!mine) setPop((n) => n + 1);
        onPress();
      }}
      scale={0.92}
      accessibilityRole="button"
      accessibilityState={{ selected: mine }}
      accessibilityLabel={`${k.label}, ${count}${mine ? ". You reacted" : ""}`}
      hitSlop={4}
      innerStyle={{ minHeight: layout.target - 4, minWidth: 44, flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: space[3], borderRadius: 999, backgroundColor: mine ? c.areas.learn.wash : c.bg }}
    >
      <View style={{ width: 16, height: 16, alignItems: "center", justifyContent: "center" }}>
        <Stamp fire={pop}>
          <k.Icon size={16} color={mine ? c.areas.learn.deep : c.muted} fill={mine && k.key === "heart" ? c.areas.learn.deep : "none"} />
        </Stamp>
      </View>
      {/* The name says what the icon means (the triangle is Worry, not Report). */}
      <T v="small" style={{ color: mine ? c.areas.learn.deep : c.muted }}>
        {k.label}
      </T>
      {count > 0 ? <RollingNumber value={count} v="small" style={{ color: mine ? c.areas.learn.deep : c.ink }} /> : null}
    </Press>
  );
}

function Reactions({ item, onReact }: { item: WallReplyItem; onReact: (k: WallReactionKey) => void }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
      {REACTIONS.map((k) => (
        <ReactionChip key={k.key} k={k} count={item.reactions[k.key] ?? 0} mine={item.mine.includes(k.key)} onPress={() => onReact(k.key)} />
      ))}
    </View>
  );
}

function Byline({ x, pinned }: { x: WallReplyItem; pinned?: boolean }) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap" }}>
      {pinned ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: c.ink, borderRadius: 999, paddingHorizontal: space[2], paddingVertical: 2 }}>
          <Pin size={12} color={c.bg} />
          <T v="caption" style={{ color: c.bg }}>
            Case of the week
          </T>
        </View>
      ) : null}
      <T v="small" tone={x.isFaculty ? "link" : "ink"} style={{ fontFamily: fonts.bold }}>
        {who(x)}
      </T>
      <T v="small" tone="muted">
        {when(x.createdAt)}
      </T>
    </View>
  );
}

/** A reply being written under a post: kept by post id in the screen, so a post scrolled off and back keeps it. */
export type ReplyDraft = { open: boolean; text: string; anon: boolean };
const NO_DRAFT: ReplyDraft = { open: false, text: "", anon: false };

export function PostView({ p, draft = NO_DRAFT, onDraft, onReact, onReply, onMore, onReportReply }: { p: WallPostItem; draft?: ReplyDraft; onDraft: (postId: string, patch: Partial<ReplyDraft> | null) => void; onReact: (t: { postId?: string; replyId?: string }, k: WallReactionKey) => void; onReply: (postId: string, text: string, anon: boolean) => Promise<boolean>; onMore: (p: WallPostItem) => void; onReportReply?: (r: WallReplyItem) => void }) {
  const c = useTheme();
  const { open, text, anon } = draft;
  const [busy, setBusy] = React.useState(false);
  const n = p.replies.length;
  return (
    <View testID={`post-${p.id}`} style={{ padding: space[4], gap: space[3], borderRadius: layout.radiusLg, backgroundColor: c.card }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], marginVertical: -space[2] }}>
        <View style={{ flex: 1 }}>
          <Byline x={p} pinned={p.isPinned} />
        </View>
        <IconButton label="More" onPress={() => onMore(p)} testID={`post-more-${p.id}`}>
          <MoreHorizontal size={20} color={c.muted} />
        </IconButton>
      </View>
      <T v="reading">{p.content}</T>
      <Reactions item={p} onReact={(k) => onReact({ postId: p.id }, k)} />
      <Press testID={`post-replies-${p.id}`} onPress={() => onDraft(p.id, { open: !open })} accessibilityRole="button" accessibilityState={{ expanded: open }} innerStyle={{ minHeight: layout.target, flexDirection: "row", alignItems: "center", gap: space[2], alignSelf: "flex-start" }}>
        <MessageCircle size={18} color={c.link} />
        <T v="small" tone="link">
          {open ? "Hide replies" : n === 0 ? "Reply" : n === 1 ? "1 reply" : `${n} replies`}
        </T>
      </Press>
      {open ? (
        <Animated.View entering={presets.pop(0)} style={{ gap: space[3] }}>
          <StaggerList>
            {p.replies.map((r) => (
              <View key={r.id} testID={`wall-reply-${r.id}`} style={{ gap: space[2], padding: space[3], marginBottom: space[2], marginLeft: space[4], borderRadius: layout.radius, borderTopLeftRadius: 6, backgroundColor: c.bg }}>
                <Byline x={r} />
                <T v="body">{r.content}</T>
                <Reactions item={r} onReact={(k) => onReact({ replyId: r.id }, k)} />
                {onReportReply ? <Button kind="text" label="Report this reply" onPress={() => onReportReply(r)} testID={`wall-reply-report-${r.id}`} /> : null}
              </View>
            ))}
          </StaggerList>
          <Field label="Your reply" area value={text} onChangeText={(t) => onDraft(p.id, { text: t })} maxLength={2000} testID={`reply-field-${p.id}`} />
          <SwitchRow title="Reply without your name" value={anon} onChange={(v) => onDraft(p.id, { anon: v })} />
          <Button
            kind="quiet"
            label="Send reply"
            busy={busy}
            needsServer
            disabled={!text.trim()}
            onPress={async () => {
              setBusy(true);
              const sent = await onReply(p.id, text.trim(), anon);
              setBusy(false);
              if (sent) onDraft(p.id, { text: "", anon: false });
            }}
            testID={`reply-send-${p.id}`}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

/** A post or reply as the wall shows it the moment the server has taken it (the next read brings the server's own copy). */
export function newWallItem(id: string | undefined, content: string, isAnonymous: boolean): WallReplyItem {
  return { id: id || `sent-${Date.now()}`, content, isAnonymous, isFaculty: false, createdAt: new Date().toISOString(), reactions: {}, mine: [] };
}

/** The wall with a new post in its place: first after the pinned ones. Already there (the read won the race): unchanged. */
export function withPost(f: WallFeed, post: WallPostItem): WallFeed {
  if (f.posts.some((p) => p.id === post.id)) return f;
  const pinned = f.posts.filter((p) => p.isPinned);
  return { ...f, posts: [...pinned, post, ...f.posts.filter((p) => !p.isPinned)] };
}

/** The wall with a new reply at the end of its post's replies. Already there: unchanged. */
export function withReply(f: WallFeed, postId: string, reply: WallReplyItem): WallFeed {
  return { ...f, posts: f.posts.map((p) => (p.id !== postId || p.replies.some((r) => r.id === reply.id) ? p : { ...p, replies: [...p.replies, reply] })) };
}

function Composer({ open, onClose, onSent, conduct }: { open: boolean; onClose: () => void; /** The post the server just took, to show at once. */ onSent: (post: WallPostItem) => void; /** The posting rules before a first post (missing on older servers). */ conduct?: Conduct }) {
  const [text, setText] = React.useState("");
  const [anon, setAnon] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const gate = useConductGate(conduct);
  // Two sheets never stack: the composer steps aside while the rules show, and comes back with the text on Not now.
  const post = () => gate.check((agreed) => void send(agreed));
  const send = async (agreed: boolean) => {
    setBusy(true);
    try {
      const content = text.trim();
      const r = await wallApi.post({ content, isAnonymous: anon, acceptConduct: agreed || undefined });
      haptic.success();
      setText("");
      setAnon(false);
      onSent({ ...newWallItem(r?.id, content, anon), isPinned: false, replies: [] });
      onClose();
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
    {gate.sheet}
    <Sheet open={open && !gate.open} onClose={onClose} title="Post to the wall" testID="wall-compose">
      <View style={{ gap: space[3] }}>
        <Field label="What do you want to say?" area value={text} onChangeText={setText} maxLength={2000} testID="wall-text" />
        <SwitchRow title="Post without your name" meta={anon ? "Nobody in your batch sees who wrote it." : undefined} value={anon} onChange={setAnon} testID="wall-anon" />
        <Button label="Post" busy={busy} needsServer disabled={!text.trim()} onPress={post} testID="wall-send" />
      </View>
    </Sheet>
    </>
  );
}

/** What a post can do (react, reply, report), and the "more" sheet that belongs to it. */
function useWallActions() {
  const qc = useQueryClient();
  const [more, setMore] = React.useState<WallPostItem | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [moreReply, setMoreReply] = React.useState<WallReplyItem | null>(null);

  const react = async (target: { postId?: string; replyId?: string }, key: WallReactionKey) => {
    haptic.select();
    qc.setQueryData<WallFeed>(mapWallKeys.wall, (f) => (f ? flipReaction(f, target, key) : f));
    // Sent now, or when the internet is back (in order, so on-off-on ends on). Undone only if the server refuses it.
    void queueWrite({ method: "POST", path: "/wall/reactions", body: { ...target, reaction: key }, scope: "wall-react" }).catch((e: unknown) => {
      qc.setQueryData<WallFeed>(mapWallKeys.wall, (f) => (f ? flipReaction(f, target, key) : f));
      toast.show(messageOf(e));
    });
  };

  const reply = async (postId: string, text: string, anon: boolean): Promise<boolean> => {
    try {
      const r = await wallApi.reply(postId, { content: text, isAnonymous: anon });
      haptic.success();
      // The reply shows at once, from what the server just took; the wall is read again in the background.
      qc.setQueryData<WallFeed>(mapWallKeys.wall, (f) => (f ? withReply(f, postId, newWallItem(r?.id, text, anon)) : f));
      void qc.invalidateQueries({ queryKey: mapWallKeys.wall });
      return true;
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
      return false;
    }
  };

  const report = async (p: WallPostItem) => {
    setBusy(true);
    try {
      await wallApi.report({ postId: p.id });
      haptic.success();
      toast.show("Reported. Thanks for flagging it.");
      setMore(null);
    } catch (e) {
      toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  const reportReply = async (r: WallReplyItem) => {
    if (busy) return;
    setBusy(true);
    try {
      await wallApi.report({ replyId: r.id });
      haptic.success();
      toast.show("Reported. Thanks for flagging it.");
      setMoreReply(null);
    } catch (e) {
      toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  // Replies being written, by post id: a post that scrolls off the screen and back keeps its box, text and switch.
  const [drafts, setDrafts] = React.useState<Record<string, ReplyDraft>>({});
  const draft = React.useCallback((postId: string, patch: Partial<ReplyDraft> | null) => {
    setDrafts((d) => {
      if (!patch) {
        const rest = { ...d };
        delete rest[postId];
        return rest;
      }
      return { ...d, [postId]: { ...(d[postId] ?? NO_DRAFT), ...patch } };
    });
  }, []);
  return { react, reply, report, reportReply, more, setMore, moreReply, setMoreReply, busy, drafts, draft };
}

export function WallScreen() {
  const c = useTheme();
  const qc = useQueryClient();
  const q = useWall();
  const [compose, setCompose] = React.useState(false);
  const a = useWallActions();
  // The posts are one virtualised list: only the posts on screen are drawn, however many there are.
  const list = screenList<WallPostItem>({
    data: q.data?.posts ?? [],
    keyOf: (p) => p.id,
    render: (p) => (
      <View style={{ paddingBottom: space[3] }}>
        <PostView key={p.id} p={p} draft={a.drafts[p.id]} onDraft={a.draft} onReact={(t, k) => void a.react(t, k)} onReply={a.reply} onMore={a.setMore} onReportReply={a.setMoreReply} />
      </View>
    ),
  });
  return (
    <Screen testID="wall" title="Class wall" lead="Posts from your batch. You can post without your name." onRefresh={() => void q.refetch()} refreshing={q.isRefetching} list={list} footer={q.data ? <Button label="Write a post" icon={<Plus size={20} color={c.onLime} />} onPress={() => setCompose(true)} testID="wall-write" /> : undefined}>
      <Stack.Screen options={{ title: "" }} />
      {q.data?.posts.length ? null : (
        <Load q={q} what="the wall" skeleton={<RowsSkeleton rows={5} />}>
          {() => <QuietEmpty title="Nothing on the wall yet" body="Start the conversation. You can post without your name." art={<Jyo pose="resting" size={56} />} testID="wall-empty" />}
        </Load>
      )}
      <Sheet open={a.more !== null} onClose={() => a.setMore(null)} title="This post" testID="wall-more">
        <View style={{ gap: space[3] }}>
          <T tone="muted">Faculty will look at it.</T>
          <Button kind="danger" label="Report this post" busy={a.busy} onPress={() => a.more && void a.report(a.more)} testID="wall-report" />
          <Button kind="text" full label="Cancel" onPress={() => a.setMore(null)} />
        </View>
      </Sheet>
      <Sheet open={a.moreReply !== null} onClose={() => a.setMoreReply(null)} title="This reply" testID="wall-more-reply">
        <View style={{ gap: space[3] }}>
          <T tone="muted">Faculty will look at it.</T>
          <Button kind="danger" label="Report this reply" busy={a.busy} onPress={() => a.moreReply && void a.reportReply(a.moreReply)} testID="wall-reply-report-send" />
          <Button kind="text" full label="Cancel" onPress={() => a.setMoreReply(null)} />
        </View>
      </Sheet>
      <Composer open={compose} conduct={q.data?.conduct} onClose={() => setCompose(false)} onSent={(post) => {
          // The post shows at once, from what the server just took; the wall is read again in the background.
          qc.setQueryData<WallFeed>(mapWallKeys.wall, (f) => (f ? withPost(f, post) : f));
          void qc.invalidateQueries({ queryKey: mapWallKeys.wall });
        }} />
    </Screen>
  );
}

import * as React from "react";

import { doubtListView } from "@/api/adapt-learn";
import type { DoubtList, DoubtRow } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { useDoubts } from "@/api/queries";
import { api } from "@/auth";
import { Badge, Button, Empty, ErrorBox, open, Row, Rows, say, Screen, Skeleton, Tabs } from "@/next/kit";
import { ago, answers, enc } from "./words";

/** One doubt in a list: the question in full, who and when, and where it stands. */
export function DoubtLine({ d }: { d: DoubtRow }) {
  const state = d.status === "solved" ? <Badge tone="good">Solved</Badge> : d.lastReplyBy === "faculty" ? <Badge tone="good" icon="message">Kavya answered</Badge> : d.kind === "complaint" ? <Badge tone="careful">Something is wrong</Badge> : d.replies ? <Badge icon="message">{answers(d.replies)}</Badge> : <Badge icon="clock">No answer yet</Badge>;
  return <Row icon={d.mine ? "me" : "message"} title={d.title} sub={[d.mine ? "You" : d.author, ago(d.createdAt).replace(/^(Today|Yesterday)$/, (w) => w.toLowerCase()), d.topic].filter(Boolean).join(", ")} more={state} to={`/doubt/${enc(d.id)}`} testID={`doubt-${d.id}`} />;
}

type Side = "all" | "mine";
/** Doubts of the batch, newest first. `tab`: one of the first pages of a lectures only account. */
export function Doubts({ tab }: { tab?: boolean }) {
  const [side, setSide] = React.useState<Side>("all");
  const q = useDoubts(side === "mine");
  const [more, setMore] = React.useState<{ side: Side; pages: DoubtList[] }>({ side, pages: [] });
  const pages = more.side === side ? more.pages : [];
  const all = [...(q.data?.items ?? []), ...pages.flatMap((p) => p.items)];
  const seen = new Set<string>();
  const rows = all.filter((d) => !seen.has(d.id) && !!seen.add(d.id));
  const next = pages.length ? pages[pages.length - 1]!.nextCursor : (q.data?.nextCursor ?? null);
  const busy = React.useRef(false);
  const older = async () => {
    if (busy.current || !next) return;
    busy.current = true;
    try {
      const p = doubtListView(await api.get<unknown>("/doubts", { query: { mine: side === "mine" ? 1 : undefined, limit: 50, cursor: next } }));
      setMore({ side, pages: [...pages, p] });
    } catch (e) {
      say(messageOf(e));
    }
    busy.current = false;
  };
  return (
    <Screen
      title="Doubts"
      under={tab ? undefined : "Asked by your batch, answered by Kavya and by each other"}
      back={tab ? undefined : "/learn"}
      testID="doubts"
      onRefresh={() => {
        setMore({ side, pages: [] });
        return q.refetch();
      }}
      dock={
        <Button icon="pen" onPress={() => open("/doubts/ask")} testID="doubts-ask">
          Ask a doubt
        </Button>
      }
      list={
        <Rows
          data={rows}
          keyOf={(d: DoubtRow) => d.id}
          row={(d: DoubtRow) => <DoubtLine d={d} />}
          onEnd={next ? () => void older() : undefined}
          head={<Tabs items={[{ id: "all", title: "Everyone" }, { id: "mine", title: "Mine" }]} on={side} onChange={(id) => setSide(id as Side)} />}
          empty={
            q.isError ? (
              <ErrorBox what="the doubts" onRetry={() => q.refetch()} error={q.error} />
            ) : !q.data ? (
              <Skeleton kind="rows" n={5} />
            ) : (
              <Empty title={side === "mine" ? "You have not asked anything yet" : "No doubts yet"} pose="think">
                {side === "mine" ? "Ask from any lesson, note or medicine. The answer comes back to the same place." : "The first question helps the whole batch."}
              </Empty>
            )
          }
        />
      }
    />
  );
}

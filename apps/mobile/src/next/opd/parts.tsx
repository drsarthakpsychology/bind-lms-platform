import * as React from "react";

import { useClock } from "@/next/opd/clock";
import { CAN, pickBatch, useBatchId, useOverview, usePhone, type Done, type Overview, type Session, type Visit } from "@/next/api/opd";
import { Avatar, Badge, Beside, changed, confirmed, Icon, later, Options, Panel, Quiet, Row, say, T, type Action } from "@/next/kit";
import { messageOf } from "@/api/errors";
import { openLink } from "@/lib/open";
import { normalizeMobile } from "@/lib/phone";
import type { AtOnce } from "@/next/action-policy";
import { cannotUndo, type Sure } from "@/next/undo";
import { extras, momentOf, visitWords } from "./words";

/**
 * Does it at once and tells every place it belongs to. Whether there is an Undo stands in src/next/action-policy.ts;
 * the server's answer says how it is taken back.
 */
export function act(o: { policy: AtOnce; word: string; note?: string; run: () => Promise<Done>; changes: Action | Action[]; show?: () => void; back?: () => void; then?: (d: Done) => void }): void {
  let done: Done | undefined;
  const run = async () => {
    done = await o.run();
    if (done.warn) say(done.warn, 6000);
    // Told already and no exact way back: no Undo that would only fail.
    if (!done.undo) cannotUndo(id);
    return done;
  };
  const id = later({
    policy: o.policy,
    word: o.word,
    note: o.note,
    changes: o.changes,
    show: o.show,
    back: o.back,
    batch: true,
    run,
    undo: async () => {
      if (done?.undo) await done.undo();
      else throw new Error("It is done already.");
    },
    then: (r) => o.then?.(r as Done),
  });
}
/** Asks when the policy says so, then waits for the server. True when it is done: a panel closes only then. */
export function sure(o: Omit<Sure, "run" | "then" | "batch"> & { run: () => Promise<Done> }): Promise<boolean> {
  return confirmed({ ...o, batch: true, then: (r) => ((r as Done).warn ? say((r as Done).warn!, 6000) : undefined) });
}
/** For what can not be taken back, such as a message: the button waits, then one line says what happened. False keeps the panel open. */
export async function send(run: () => Promise<Done>, changes: Action | Action[]): Promise<boolean> {
  try {
    const d = await run();
    (Array.isArray(changes) ? changes : [changes]).forEach((a) => changed(a));
    say(d.told);
    return true;
  } catch (e) {
    say(messageOf(e), 5000);
    return false;
  }
}

/** The batch above the title. One running batch is not shown. */
export function useBatchTop(): { over?: string; onOver?: () => void; panel: React.ReactNode; o: Overview | undefined; canWrite: boolean } {
  const q = useOverview();
  const picked = useBatchId();
  const [open, setOpen] = React.useState(false);
  const o = q.data;
  const many = (o?.batches.length ?? 0) > 1;
  const now = o?.batches.find((b) => b.id === (picked ?? o.batchId));
  const choose = (id: string | null) => {
    pickBatch(id);
    setOpen(false);
  };
  return {
    o,
    canWrite: o ? o.canWrite && !o.ended : true,
    over: many ? (now?.name ?? "All batches") : undefined,
    onOver: many ? () => setOpen(true) : undefined,
    panel: (
      <Panel open={open} onClose={() => setOpen(false)} title="Which batch?" testID="batch-panel">
        {CAN.allBatches ? null : <T tone="soft">OPD shows one batch at a time.</T>}
        <Options items={[...(CAN.allBatches ? [{ title: "All batches", icon: "people" as const, onPress: () => choose(null), testID: "batch-all" }] : []), ...(o?.batches ?? []).map((b) => ({ title: b.name, icon: "people" as const, onPress: () => choose(b.id), testID: `batch-${b.id}` }))]} />
      </Panel>
    ),
  };
}

/** The line for somebody who may only look, or a batch that has ended. A value, not a part: nothing must take no room. */
export function lookOnly(o: Overview | undefined): React.ReactElement | null {
  if (!o || (o.canWrite && !o.ended)) return null;
  return <T tone="soft">{o.ended ? "This batch has ended. You can look, not change." : "You can look. Kavya makes changes."}</T>;
}

/** What stands under a flat row inside the same card. */
export const INSIDE = { paddingHorizontal: 16, paddingBottom: 14 } as const;

export const Face = ({ name, photo, size = 44 }: { name: string; photo?: string | null; size?: number }) => <Avatar name={name} photo={photo} size={size} />;

/** One student on one OPD: who, what for, and how it stands now. */
export function VisitRow({ v, s, today, onPress, onHold }: { v: Visit; s: Session; today: string; onPress: () => void; onHold?: () => void }) {
  const now = useClock();
  const m = momentOf(s, now, today);
  const w = visitWords(v, m, s.marked, s.cancelled);
  const x = extras(v, m);
  return (
    <Row
      lead={<Face name={v.name} photo={v.photo} />}
      title={v.name}
      sub={w.line}
      more={x.length ? <T v="small" tone="ink">{x.join(", ")}</T> : undefined}
      // Everybody in this list comes: only what is different says so.
      end={
        w.state === "Coming" ? undefined : (
          <Badge tone={w.tone} icon={w.icon}>
            {w.state}
          </Badge>
        )
      }
      label={`${v.name}, ${w.line}, ${w.state}${x.length ? `, ${x.join(", ")}` : ""}`}
      onPress={onPress}
      onHold={onHold}
      testID={`visit-${v.userId}`}
    />
  );
}

/** Call, Message, WhatsApp: the same order everywhere. What there is no number for is left out. */
export function Reach({ userId, phone: have, name, onMessage }: { userId: string; phone: string | null; name: string; onMessage?: () => void }) {
  const phone = usePhone(userId, have);
  const n = phone ? normalizeMobile(phone) : null;
  const wa = n ? (n.startsWith("+") ? n.slice(1) : `91${n}`) : null;
  return (
    <Beside min={6}>
      {n ? (
        <Quiet onPress={() => void openLink(`tel:${n}`)} testID="reach-call" label={`Call ${name}`}>
          Call
        </Quiet>
      ) : null}
      {onMessage ? (
        <Quiet onPress={onMessage} testID="reach-message" label={`Message ${name}`}>
          Message
        </Quiet>
      ) : null}
      {wa ? (
        <Quiet onPress={() => void openLink(`https://wa.me/${wa}`)} testID="reach-whatsapp" label={`WhatsApp ${name}`}>
          WhatsApp
        </Quiet>
      ) : null}
    </Beside>
  );
}
export const Chevron = () => <Icon name="next" tone="soft" size="small" />;

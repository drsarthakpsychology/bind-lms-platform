"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { TabRow } from "@/components/ds";
import type { ClinicOpdAwayRange } from "@/lib/app-api/contract";
import type { ClinicLeaveRequest, ClinicMyLeave, ClinicMyLeaveDaysOff, ClinicMyLeaveDaysOffFields, ClinicMyOnline, ClinicMySession, ClinicOnlineRequest } from "@/lib/clinic/types";
import type { Res } from "./result";
import { DaysOffRow, LeaveAsk, LeaveBalance, RequestRow, applyLeaveChange, type LeaveActions, type LeaveChange } from "./leave-panel";
import { OnlineRow, type OnlineActions } from "./online-panel";

/**
 * The student Leave page: one place to ask (LeaveAsk: leave, OPD leave,
 * online, leave early) and My requests, with the leave balance above them.
 * While asking, the number of leaves shows once a day is picked. The `view` query param (`leave|online|requests`, default
 * `leave`) opens the right view from a notification; `online` opens the ask
 * with Online already picked. The form stays mounted while My requests shows.
 */

export type LeaveView = "leave" | "online" | "requests";

const VIEWS: { id: "leave" | "requests"; label: string }[] = [
  { id: "leave", label: "Ask" },
  { id: "requests", label: "What I asked for" },
];

const UNREACHABLE = "Could not reach the server.";

type RequestItem =
  | { type: "leave"; r: ClinicLeaveRequest }
  | { type: "days"; r: ClinicOpdAwayRange }
  | { type: "online"; r: ClinicOnlineRequest };

/** Leave requests, days off and online requests together, newest first (drafts first). */
function requestItems(requests: ClinicLeaveRequest[], ranges: ClinicOpdAwayRange[], online: ClinicOnlineRequest[]): RequestItem[] {
  const all: (RequestItem & { at: string })[] = [
    ...requests.map((r) => ({ type: "leave" as const, r, at: r.createdAt })),
    ...ranges.map((r) => ({ type: "days" as const, r, at: r.createdAt })),
    ...online.map((r) => ({ type: "online" as const, r, at: r.createdAt })),
  ];
  // Drafts (sending now) have no time yet: they go first.
  const key = (x: { r: { id: string }; at: string }) => (x.r.id.startsWith("draft-") ? "9" : x.at);
  return all.sort((a, b) => key(b).localeCompare(key(a)));
}

export function LeavePage({
  data,
  upcoming,
  actions,
  onlineActions,
  ended,
  online,
  initialView,
  day,
  draftKey = null,
}: {
  data: ClinicMyLeave & ClinicMyLeaveDaysOffFields;
  upcoming: ClinicMySession[];
  actions: LeaveActions;
  onlineActions: OnlineActions;
  /** The batch has ended: no new asks, history stays. */
  ended?: string;
  /** Present only when online attendance is switched on and the batch has not ended. */
  online?: ClinicMyOnline;
  initialView: LeaveView;
  /** "I can't come" was pressed on this day: it is already picked. */
  day?: string;
  /** Unsent answers wait under this name (one per student). */
  draftKey?: string | null;
}) {
  const router = useRouter();
  const [view, setView] = React.useState<"leave" | "requests">(initialView === "requests" ? "requests" : "leave");

  // Leave requests on the screen: sent at once, kept when the server says yes.
  const [confirmed, setConfirmed] = React.useState<LeaveChange[]>([]);
  const [seen, setSeen] = React.useState(data.requests);
  if (seen !== data.requests) {
    setSeen(data.requests);
    setConfirmed([]);
  }
  const base = React.useMemo(() => confirmed.reduce(applyLeaveChange, data.requests), [confirmed, data.requests]);
  const [shown, change] = React.useOptimistic(base, applyLeaveChange);
  const [, startTransition] = React.useTransition();

  const send = React.useCallback(
    (c: LeaveChange, call: () => Promise<Res<unknown>>, keep: (data: unknown) => LeaveChange) =>
      new Promise<string | null>((resolve) => {
        startTransition(async () => {
          change(c);
          const res = await call().catch(() => ({ ok: false as const, error: UNREACHABLE }));
          if (!res.ok) {
            resolve(res.error || UNREACHABLE);
            return;
          }
          startTransition(() => setConfirmed((d) => [...d, keep(res.data)]));
          router.refresh();
          resolve(null);
        });
      }),
    [change, router],
  );

  // From what the server has taken, not from what is being sent: the days stay in the form until it has gone.
  const asked = new Set(base.filter((r) => r.status === "pending" && r.kind === "leave").flatMap((r) => r.sessions.map((s) => s.id)));
  const waiting = Math.max(data.balance.pending, shown.filter((r) => r.status === "pending" && r.kind === "leave").length);

  // Online requests on the screen, the same way.
  const [local, setLocal] = React.useState<{ added: ClinicOnlineRequest[]; gone: string[] }>({ added: [], gone: [] });
  const [seenOnline, setSeenOnline] = React.useState(online);
  if (seenOnline !== online) {
    setSeenOnline(online);
    setLocal({ added: [], gone: [] });
  }
  const onlineRequests = online
    ? [...local.added.filter((a) => !online.requests.some((r) => r.id === a.id)), ...online.requests].map((r) =>
        local.gone.includes(r.id) && r.status === "pending" ? { ...r, status: "withdrawn" as const, canWithdraw: false } : r,
      )
    : [];
  const askedOnline = new Set(onlineRequests.filter((r) => r.status === "pending" || r.status === "approved").map((r) => r.session.id));
  const onlineChoices = online ? online.choices.filter((c) => !askedOnline.has(c.id)) : [];

  const submitOnline = React.useCallback(
    (created: ClinicOnlineRequest[]) => {
      setLocal((l) => ({ ...l, added: [...created, ...l.added] }));
      startTransition(() => router.refresh());
    },
    [router],
  );

  const withdrawOnline = React.useCallback(
    (id: string): Promise<string | null> =>
      (async () => {
        setLocal((l) => ({ ...l, gone: [...l.gone, id] }));
        const res = await onlineActions.withdraw(id).catch(() => ({ ok: false as const, error: UNREACHABLE }));
        if (!res.ok) {
          setLocal((l) => ({ ...l, gone: l.gone.filter((x) => x !== id) }));
          return res.error || UNREACHABLE;
        }
        startTransition(() => router.refresh());
        return null;
      })(),
    [onlineActions, router],
  );

  const leaveWithdraw = React.useCallback(
    (id: string) => send({ type: "cancel", id }, () => actions.cancel(id), () => ({ type: "cancel", id })),
    [send, actions],
  );

  const daysOff = actions.daysOff && data.daysOff ? { info: data.daysOff, remove: actions.daysOff.remove } : null;

  const choose = (v: "leave" | "requests") => {
    setView(v);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", v === "leave" ? "/leave" : `/leave?view=${v}`);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {ended ? (
        <p data-batch-ended className="type-small text-muted-foreground">
          {ended}
        </p>
      ) : null}
      <TabRow label="Leave" tabs={VIEWS} current={view} onSelect={choose} />
      <div hidden={view !== "leave"}>
        {!ended ? (
          <LeaveAsk
            data={data}
            upcoming={upcoming}
            actions={actions}
            send={send}
            asked={asked}
            online={online ? { choices: onlineChoices, request: onlineActions.request, onSubmitted: submitOnline } : undefined}
            start={initialView === "online" ? "online" : undefined}
            day={day}
            draftKey={draftKey}
            onSeeRequests={() => choose("requests")}
          />
        ) : null}
      </div>
      <div hidden={view !== "requests"} className={view === "requests" ? "flex min-w-0 flex-col gap-[var(--ds-section)]" : undefined}>
        <LeaveBalance balance={data.balance} waiting={waiting} />
        <MyRequests
          requests={shown}
          daysOff={daysOff}
          online={onlineRequests}
          leaveWithdraw={leaveWithdraw}
          onlineWithdraw={withdrawOnline}
        />
      </div>
    </div>
  );
}

function MyRequests({
  requests,
  daysOff,
  online,
  leaveWithdraw,
  onlineWithdraw,
}: {
  requests: ClinicLeaveRequest[];
  daysOff: { info: ClinicMyLeaveDaysOff; remove: (id: string) => Promise<Res<unknown>> } | null;
  online: ClinicOnlineRequest[];
  leaveWithdraw: (id: string) => Promise<string | null>;
  onlineWithdraw: (id: string) => Promise<string | null>;
}) {
  const items = requestItems(requests, daysOff?.info.ranges ?? [], online);
  return (
    <section aria-labelledby="my-requests" className="flex min-w-0 flex-col gap-2">
      <h2 id="my-requests" className="type-h3">
        What I asked for
      </h2>
      {items.length ? (
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {items.map((x) =>
            x.type === "leave" ? (
              <RequestRow key={x.r.id} r={x.r} withdraw={() => leaveWithdraw(x.r.id)} />
            ) : x.type === "days" ? (
              <DaysOffRow key={x.r.id} r={x.r} info={daysOff!.info} remove={daysOff!.remove} />
            ) : (
              <OnlineRow key={x.r.id} r={x.r} withdraw={() => onlineWithdraw(x.r.id)} />
            ),
          )}
        </ul>
      ) : (
        <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">No requests yet.</p>
      )}
    </section>
  );
}

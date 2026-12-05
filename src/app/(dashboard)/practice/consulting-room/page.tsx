import { GameFrame } from "@/components/play/game-frame";
import { uiV2 } from "@/lib/ui/v2-server";
import { Row, RowList } from "@/components/ds";
import { requireSession } from "@/lib/auth/guards";
import { createClient, createAdminClient } from "@/lib/supabase/server";

import { CasePicker, ConsultingRoomHeader } from "./case-picker";
import { SimulationBadge } from "./simulation-badge";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { isFeatureEnabled, requireFeature } from "@/lib/flags";
import { BackPill } from "@/components/study/back";
import { arrangeCases } from "@/lib/cases/fresh";
import { ownerTag } from "@/lib/cases/progress";
import { requestNow } from "@/lib/cases/server";
import type { HistoryRow } from "@/lib/history/order";

export const dynamic = "force-dynamic";

/**
 * /practice/consulting-room: pick a case and start a session.
 * The flagship tool. Lists published sim cases (hand-built seed first).
 */
export default async function ConsultingRoomPage() {
  await requireFeature("consulting_room");
  const admin = createAdminClient();
  const { data: published } = await admin
    .from("sim_cases")
    .select("id, title, difficulty, case_data, source")
    .eq("status", "published")
    .eq("approved", true)
    .order("created_at", { ascending: true });

  const supabase = await createClient();
  // The signed-in profile getSession already read for this request (no extra sign-in check).
  const user = await requireSession();

  // Per-case session state for this student: any active session → in
  // progress; else the best completed debrief score.
  const mySessionsData: { id: string; case_id: string; status: string; created_at?: string }[] | null = user
    ? await (async () => {
        const { data } = await supabase
          .from("sim_sessions")
          .select("id, case_id, status, created_at")
          .eq("user_id", user.id)
          .in("status", ["active", "complete"])
          .order("created_at", { ascending: true });
        return (data ?? []) as { id: string; case_id: string; status: string; created_at?: string }[];
      })()
    : null;
  const myScores = user
    ? await admin
        .from("sim_scores")
        .select("session_id, overall")
        .eq("user_id", user.id)
    : { data: null };
  const scoresBySession = new Map(
    (myScores?.data ?? []).map((s) => [String(s.session_id), Number(s.overall ?? 0)]),
  );
  const stateByCase = new Map<string, { state: "not_started" | "in_progress" | "completed"; score?: number; sessionId?: string }>();
  // Done cases as an answer history (src/lib/cases/fresh.ts): the latest completed session per case.
  const doneRows = new Map<string, HistoryRow>();
  for (const s of mySessionsData ?? []) {
    const key = String(s.case_id);
    const existing = stateByCase.get(key);
    if (s.status === "active") {
      // The newest open session is the one to go back to.
      stateByCase.set(key, { state: "in_progress", sessionId: String(s.id) });
    } else if (s.status === "complete" && existing?.state !== "in_progress") {
      stateByCase.set(key, { state: "completed", score: scoresBySession.get(String(s.id)) });
    }
    if (s.status === "complete") {
      const score = scoresBySession.get(String(s.id));
      doneRows.set(key, { item: key, seen: 1, ok: typeof score === "number" ? score >= 2.5 : null, at: s.created_at ? Date.parse(s.created_at) || 0 : 0, due: null });
    }
  }

  const dbCases = published ?? [];
  // The DB is the source of truth (the authored character bank + the 8
  // clinical cases are all published/approved rows). The static SEED_CASES
  // merge is gone. It duplicated every title (once id="" from the seed,
  // once from the row). The card hook is the patient's OWN words; the
  // summary is the non-diagnostic clinical line.
  // Gamification: stars from the best score (>=7/10 = 3, >=5 = 2, >=3 = 1),
  // and difficulty-gated unlock progression driven by completed-case count.
  const completedCount = Array.from(stateByCase.values()).filter((s) => s.state === "completed").length;
  const UNLOCK_AT: Record<string, number> = { cooperative: 0, guarded: 2, resistant: 5, crisis: 8 };
  const scoreToStars = (score?: number | null): number => {
    if (typeof score !== "number") return 0;
    if (score >= 7) return 3;
    if (score >= 5) return 2;
    if (score >= 3) return 1;
    return 0;
  };

  const merged = dbCases.map((c) => {
    const data = c.case_data as { difficulty?: string; presentation?: string; chief_complaint_in_own_words?: string; identity?: { name?: string } };
    const difficulty = data.difficulty ?? "cooperative";
    const st = stateByCase.get(c.id);
    return {
      id: c.id,
      title: c.title,
      difficulty,
      summary: data.presentation ?? "",
      hook: data.chief_complaint_in_own_words ?? "",
      // `source` is the TOP-LEVEL sim_cases column, not a key inside case_data:
      // reading it from case_data always fell back to "corpus", so every card
      // footer wrongly said "Awaiting faculty review".
      source: (c.source ?? "corpus") === "hand_built" ? ("hand_built" as const) : ("corpus" as const),
      state: (st?.state ?? "not_started") as "not_started" | "in_progress" | "completed",
      score: st?.score ?? null,
      stars: st?.state === "completed" || st?.score != null ? scoreToStars(st?.score) : 0,
      unlocked: completedCount >= (UNLOCK_AT[difficulty] ?? 0) || st?.state !== "not_started",
      unlockAt: UNLOCK_AT[difficulty] ?? 0,
      sessionId: st?.state === "in_progress" ? st.sessionId : undefined,
    };
  });

  // Half done first, then new this week, then new, done last (a done case can still be replayed).
  const started = new Set(merged.filter((c) => c.state === "in_progress").map((c) => c.id));
  const arranged = arrangeCases(merged, (c) => c.id, { history: doneRows, now: requestNow(), student: user ? ownerTag(user.id) : "", started });
  const ordered = arranged.list.map((x) => ({ ...x.item, mark: x.mark }));

  // Weak spots (merged in here): the drill built from this student's own
  // debriefs. Shown once there is at least one scored interview.
  const weakSpotsOn = scoresBySession.size > 0 && (await isFeatureEnabled("weak_spots"));

  if (await uiV2()) {
    return (
      <GameFrame
        title="AI patient interview"
        width="wide"
        aside={<SimulationBadge />}
        tip={{
          id: "consulting-room-safety",
          label: "Safety first",
          children: (
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              <li>
                Everything here is a <strong className="text-foreground">simulation</strong>. The patient is not real.
              </li>
              <li>If you&apos;re struggling yourself, this is not the place: reach out to your faculty or a helpline.</li>
              <li>Your sessions are private to you and your faculty, and are used only for your debrief.</li>
            </ul>
          ),
        }}
      >
        <div className="flex min-w-0 flex-col gap-4">
          {weakSpotsOn ? (
            <RowList>
              <Row href="/practice/weak-spots" title="Your weak spots" meta="A drill made from your debriefs" />
            </RowList>
          ) : null}
          <CasePicker cases={ordered} recycled={arranged.recycled} />
        </div>
      </GameFrame>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <BackPill className="mb-4" />
      <ConsultingRoomHeader badge={<SimulationBadge />}>
        {weakSpotsOn ? (
          <Link href="/practice/weak-spots" className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline">
            Your weak spots and a drill from your debriefs
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        ) : null}
      </ConsultingRoomHeader>

      <CasePicker cases={ordered} recycled={arranged.recycled} />
    </div>
  );
}

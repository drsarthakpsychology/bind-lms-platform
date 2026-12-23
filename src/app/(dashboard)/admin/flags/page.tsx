import { BATCH_KEY } from "@/lib/people/visible";
import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAdmin, isSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/design-system/page-header";
import { PRACTICE_TOOLS } from "@/lib/practice/tools";
import { FlagToggle } from "./flag-toggle";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { FlagsV2 } from "../_v2/content";

export const dynamic = "force-dynamic";

/** Retired tools: merged elsewhere, so they are not shown here any more. */
const RETIRED = new Set(["modules", "rounds", "learning_profile", "personalised_patients", "decoder", "knowledge_tutor"]);

const LABELS: Record<string, string> = {
  case_library: "Case Library",
  checkin: "Weekly Check-in",
  consulting_room: "Consulting Room",
  decoder: "Decoder",
  ethics: "Ethics, law & referral",
  formulation: "Formulation",
  journal: "Journal",
  learn: "Notes & Games",
  lab: "Psychology Lab",
  judgment: "Judgment",
  knowledge_tutor: "Psychology Tutor",
  landmark: "Landmark Cases",
  modules: "Modules",
  mse: "MSE",
  osce: "OSCE",
  testing_lab: "Testing Lab",
  peer_roleplay: "Role-Play",
  rounds: "Rounds",
  skills_passport: "Skills Passport",
  supervision: "Supervision",
  two_minute_clinic: "Two-Minute Clinic",
  weak_spots: "Weak Spots",
  ui_v2: "New design",
  look_blocks: "Blocks look",
};

const EXTRA: Record<string, string> = {
  learn: "Learn with Chai: lessons, Coach, games, notes, the quiz leaderboard.",
  lab: "Experiments in Games. Check the educator review notes before switching it on.",
  ethics: "Dilemmas on MHCA 2017, POCSO and RCI scope (includes Out of Depth).",
  journal: "Private reflective journal.",
  checkin: "Weekly anonymous wellbeing check-in. You see only cohort trends.",
  supervision: "Students log supervised hours; you sign them off.",
  skills_passport: "Competencies with evidence, as a PDF.",
  weak_spots: "Where each student keeps slipping, from their answers.",
  testing_lab: "Give, score, convert and report on tests. Follows OSCE until you set it.",
  look_blocks: "Big tiles, blue, and the new places in the menu.",
  ui_v2: "The new look. Off means nobody has it.",
};

const GROUPS: { title: string; keys: string[] }[] = [
  { title: "Design", keys: ["look_blocks", "ui_v2"] },
  { title: "Learning", keys: ["learn", "lab"] },
  { title: "Practice tools", keys: [...PRACTICE_TOOLS.map((t) => t.flag as string), "testing_lab"] },
  { title: "Reflection & records", keys: ["journal", "checkin", "supervision", "skills_passport", "weak_spots"] },
];

/**
 * What students can open (2026-11 redesign): one On or Off switch per tool, grouped by kind, each with a line
 * saying what it is, and a count at the top of what students can open now.
 */
export default async function AdminFlagsPage() {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const admin = createAdminClient();
  const { data: allFlags, error: flagsErr } = await admin.from("feature_flags").select("key, status, enabled").order("key");
  const flags = (allFlags ?? []).filter((f) => !String(f.key).startsWith(BATCH_KEY));
  if (flagsErr) {
    return (
      <div className="space-y-6">
        <PageHeader title="What students can open" description="Choose what students see." />
        <p className="rounded-2xl border-2 border-foreground bg-status-info-bg p-4 text-sm font-semibold text-status-info-fg">
          Couldn&apos;t load the feature switches. Refresh to try again.
        </p>
      </div>
    );
  }
  const rows = (flags ?? []).filter((f) => !RETIRED.has(String(f.key)));
  const statusOf = (f: { status?: string | null; enabled?: boolean | null }) => ((f.status ?? (f.enabled ? "unlocked" : "off")) === "unlocked" ? "unlocked" : "off");
  /** A look can still be on for admins only (no row, or the older "live"): say so, or Off would look wrong to the admin seeing it. */
  const note = (f: { key: unknown; status?: string | null }) => (f.status === "live" ? " Only admins see it now." : "");
  const counts = { unlocked: 0, live: 0, off: 0 } as Record<string, number>;
  for (const f of rows) counts[statusOf(f)] = (counts[statusOf(f)] ?? 0) + 1;
  const desc = new Map(PRACTICE_TOOLS.map((t) => [t.flag as string, t.description]));
  const placed = new Set(GROUPS.flatMap((g) => g.keys));
  const groups = [...GROUPS, { title: "Other", keys: rows.map((f) => String(f.key)).filter((k) => !placed.has(k)) }];
  const canWrite = isSuperAdmin(me);

  if (uiV2For(await readFlags(), me.role)) {
    return (
      <FlagsV2
        counts={counts}
        canWrite={canWrite}
        groups={groups.map((g) => ({
          title: g.title,
          items: g.keys
            .map((k) => rows.find((f) => String(f.key) === k))
            .filter((f): f is NonNullable<typeof f> => Boolean(f))
            .map((f) => {
              const key = String(f.key);
              return <FlagToggle v2 key={key} flagKey={key} label={LABELS[key] ?? key} description={`${EXTRA[key] ?? desc.get(key) ?? ""}${key === "ui_v2" || key === "look_blocks" ? note(f) : ""}`} status={statusOf(f)} enabled={f.enabled as boolean} disabled={!canWrite} />;
            }),
        }))}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="What students can open" description="On: students can use it. Off: students do not see it at all." />
      <div className="grid grid-cols-2 gap-3">
        {[
          ["unlocked", "on", "bg-status-success-bg text-status-success-fg"],
          ["off", "off", "bg-status-info-bg text-status-info-fg"],
        ].map(([k, l, tone]) => (
          <div key={k} className={`rounded-2xl border-2 border-foreground p-4 ${tone}`}>
            <p className="text-3xl font-black tabular-nums">{counts[k] ?? 0}</p>
            <p className="text-caption font-semibold">{l}</p>
          </div>
        ))}
      </div>
      {!canWrite ? <p className="text-sm text-muted-foreground">View Admins can see these switches but not change them.</p> : null}
      {groups.map((g) => {
        const items = g.keys.map((k) => rows.find((f) => String(f.key) === k)).filter((f): f is NonNullable<typeof f> => Boolean(f));
        if (!items.length) return null;
        return (
          <section key={g.title} className="space-y-3">
            <h2 className="text-h3 font-bold">{g.title}</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((f) => {
                const key = String(f.key);
                return <FlagToggle key={key} flagKey={key} label={LABELS[key] ?? key} description={`${EXTRA[key] ?? desc.get(key) ?? ""}${key === "ui_v2" || key === "look_blocks" ? note(f) : ""}`} status={statusOf(f)} enabled={f.enabled as boolean} disabled={!canWrite} />;
              })}
            </div>
          </section>
        );
      })}
      <p className="text-caption text-muted-foreground">
        Rounds (flash cards) is retired, so its card review queue isn&apos;t in the menu any more. It&apos;s still at <Link href="/admin/cards" className="font-bold underline">Rounds cards</Link> if you need it.
      </p>
    </div>
  );
}

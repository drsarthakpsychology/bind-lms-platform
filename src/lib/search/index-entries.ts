import "server-only";
import { adminSight } from "@/lib/people/sight";
import { medicinePaletteEntries, modulePaletteEntries, referencePaletteEntries, visibleEntries, type PaletteEntry } from "./palette";
import { MODULES } from "@/lib/study";
import { MEDS } from "@/lib/meds";
import { referenceIndex } from "@/lib/reference/data";
import { blockedBy } from "@/lib/access/features";
import { lectureOnlyAllowed } from "@/lib/auth/scope";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";

/**
 * The heavy part of the search list: every Study module, every medicine, the
 * Quick Reference and, for admins, every student. Built on the server and sent
 * once, when search first opens (/api/search/index), instead of with every
 * signed-in page. The menu places (STATIC_ENTRIES) stay in the page, so search
 * is usable at once. Same rules as the menu: switches, the sections switched
 * off for this student, a lecture-only account's reach, admin rows to admins.
 *
 * The raw journal-article Case library is not searched: it stays off
 * (Practice tools review, Nov 2026), and reading its 37 MB file was costly.
 */
export async function searchIndexEntries({
  isAdmin,
  flags,
  blocked,
  scope,
}: {
  /** Admin side of the site (not an admin previewing the student side). */
  isAdmin: boolean;
  flags: Record<string, string>;
  blocked: string[];
  scope: "full" | "lectures_only";
}): Promise<PaletteEntry[]> {
  const [students, records] = isAdmin ? await Promise.all([studentPaletteEntries(), adminRecordEntries().catch(() => [] as PaletteEntry[])]) : [[], []];

  let reference: PaletteEntry[] = [];
  if (flags.learn === "unlocked") {
    try {
      reference = referencePaletteEntries(referenceIndex());
    } catch {
      reference = []; // search still works without the Quick Reference
    }
  }
  // Study modules and medicines: what the top bar promises ("lectures, topics, medicines").
  const topics = [...modulePaletteEntries(MODULES), ...medicinePaletteEntries(MEDS)];
  // A lecture-only account is offered only what it can open.
  const allowed = !isAdmin && scope === "lectures_only" ? lectureOnlyAllowed : undefined;
  return visibleEntries([...topics, ...students, ...records, ...reference], { flags, isAdmin, allowed, blocked: (href) => Boolean(blockedBy(href, blocked)) });
}

/**
 * One light query (5 columns), NOT loadRoster(), which runs ~10 queries plus
 * the activity rollup. Admins type a name, roll number or email to jump to
 * the student's profile.
 */
async function studentPaletteEntries(): Promise<PaletteEntry[]> {
  try {
    const admin = createAdminClient();
    const { data } = await allRows(() => admin.from("profiles").select("id, email, name, roll_number, mobile_number").eq("role", "student").order("id"));
    const sight = await adminSight();
    return (data ?? []).filter((p) => !sight.hiddenPeople.has(String(p.id))).map((p) => {
      const email = String(p.email ?? "");
      const roll = (p.roll_number as string | null) ?? null;
      const mobile = (p.mobile_number as string | null) ?? null;
      return {
        id: `st-${p.id}`,
        label: String(p.name ?? "").trim() || email.split("@")[0],
        // The phone number first after the roll number: the admin often searches to ring somebody.
        hint: [roll ?? "No roll no.", mobile, email].filter(Boolean).join(" · "),
        href: `/admin/students/${p.id}`,
        group: "Students" as const,
        ...(mobile ? { mobile } : {}),
        keywords: [email, roll ?? "", mobile ?? "", "student"].filter(Boolean).map((k) => k.toLowerCase()),
      };
    });
  } catch {
    return []; // search still works without the student list
  }
}

const dayFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", weekday: "short", timeZone: "UTC" });
const DAY = 86_400_000;

/**
 * Admin search: every course, lecture and cohort, and the clinic sessions
 * from a month back to two months ahead. Four light reads (a few columns
 * each); each one that fails is simply left out.
 */
async function adminRecordEntries(now = Date.now()): Promise<PaletteEntry[]> {
  const admin = createAdminClient();
  const safe = async <T,>(p: PromiseLike<{ data: T[] | null }>): Promise<T[]> => {
    try {
      return (await p).data ?? [];
    } catch {
      return [];
    }
  };
  const from = new Date(now - 30 * DAY).toISOString().slice(0, 10);
  const to = new Date(now + 60 * DAY).toISOString().slice(0, 10);
  const [courses, lessons, cohorts, sessions] = await Promise.all([
    safe<{ id: string; title: string | null }>(admin.from("courses").select("id, title")),
    safe<{ id: string; title: string | null; course_id: string | null }>(admin.from("lessons").select("id, title, course_id").limit(1000)),
    safe<{ id: string; name: string | null; status: string | null }>(admin.from("cohorts").select("id, name, status")),
    safe<{ id: string; title: string | null; date: string; start_time: string | null; kind: string | null; status: string | null }>(
      admin.from("clinic_sessions").select("id, title, date, start_time, kind, status").gte("date", from).lte("date", to).order("date").limit(600),
    ),
  ]);
  const courseName = new Map(courses.map((c) => [c.id, String(c.title ?? "Course")]));
  const out: PaletteEntry[] = [];
  for (const c of courses) out.push({ id: `co-${c.id}`, label: String(c.title ?? "Course"), hint: "Course · lectures, tasks and people", href: `/admin/courses/${c.id}`, group: "Courses", keywords: ["course"] });
  for (const l of lessons) {
    if (!l.course_id || !l.title) continue;
    out.push({ id: `le-${l.id}`, label: l.title, hint: `Lecture · ${courseName.get(l.course_id) ?? "Course"}`, href: `/admin/courses/${l.course_id}`, group: "Lectures", keywords: ["lecture", "video"] });
  }
  const sight = await adminSight();
  for (const c of cohorts) if (!sight.hiddenCohorts.has(c.id)) out.push({ id: `ch-${c.id}`, label: String(c.name ?? "Cohort"), hint: c.status === "ended" ? "Cohort · ended" : "Cohort · students and settings", href: `/admin/cohorts/${c.id}`, group: "Cohorts", keywords: ["cohort", "batch"] });
  for (const x of sessions) {
    const day = dayFmt.format(new Date(`${x.date}T00:00:00Z`));
    const time = x.start_time ? x.start_time.slice(0, 5) : "";
    const kind = x.kind?.startsWith("opd") ? "OPD" : "Session";
    out.push({
      id: `se-${x.id}`,
      label: `${String(x.title ?? kind)}, ${day}`,
      hint: [kind, time, x.status === "cancelled" ? "cancelled" : ""].filter(Boolean).join(" · "),
      href: `/admin/clinic/session/${x.id}`,
      group: "Sessions",
      keywords: [x.date, day.toLowerCase(), kind.toLowerCase(), "session", "clinic"],
    });
  }
  return out;
}

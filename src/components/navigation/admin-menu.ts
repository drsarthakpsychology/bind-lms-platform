/**
 * The admin side's one list of places (owner, 20 Dec 2026: "difficult to find
 * things"). Plain data, no React: the website's sidebar groups, the More
 * screen and admin search all read it, so they always agree. Grouped and
 * ordered like the phone app's admin side: Today, Teaching, Students, Clinic
 * and OPD, Certificates, Settings, then the rare pages under More.
 *
 * Nothing was removed: every admin page that was in a menu before is in here
 * (admin-menu.test.ts checks that each one opens a page).
 */

export type AdminMenuRow = {
  href: string;
  /** Plain words, the same as the page's own title where possible. */
  label: string;
  /** One short line: what the page is for (shown in search). */
  hint?: string;
  /** Key into NAV_ICONS (nav-items.tsx). */
  icon: string;
  /** Other words people type for this page. */
  keywords?: string[];
  /** Offered before anything is typed in search (the jobs done most days). */
  start?: boolean;
  /** Super Admin only: a View Admin is sent away from it. */
  superOnly?: boolean;
};

export type AdminMenuGroup = { title: string; rows: AdminMenuRow[] };

export const ADMIN_MENU: AdminMenuGroup[] = [
  {
    title: "Today",
    rows: [
      { href: "/admin", label: "Home", hint: "What needs you today", icon: "home", keywords: ["overview", "today", "dashboard", "to do"], start: true },
      { href: "/admin/inbox", label: "Inbox", hint: "Doubts and replies waiting on you", icon: "inbox", keywords: ["reply", "unanswered", "concerns"], start: true },
      { href: "/admin/emails", label: "Messages", hint: "Emails, notices and replies", icon: "mail", keywords: ["email", "mail", "notify", "announce", "send", "compose", "whatsapp"], start: true },
      { href: "/admin/doubts", label: "Doubts and concerns", hint: "Questions and private worries students sent", icon: "doubt", keywords: ["questions", "complaints", "answer"] },
      { href: "/admin/triage", label: "Needs a look", hint: "Everything waiting for a review", icon: "fileCheck", keywords: ["review", "triage", "queue"] },
    ],
  },
  {
    title: "Teaching",
    rows: [
      { href: "/admin/courses", label: "Courses and lectures", hint: "Add, change and order lectures", icon: "bookOpen", keywords: ["course", "lecture", "video", "upload", "lesson", "content"], start: true },
      { href: "/admin/submissions", label: "Review submissions", hint: "Work students handed in", icon: "clipboardCheck", keywords: ["grade", "marks", "assignment", "homework", "hand in"], start: true },
      { href: "/admin/supervision", label: "Sign-offs", hint: "Supervision hours to sign", icon: "shieldCheck", keywords: ["supervision", "hours", "sign off"] },
      { href: "/admin/forms", label: "Forms", hint: "Forms, answers and who answered", icon: "clipboardList", keywords: ["survey", "google form", "answers"] },
      { href: "/admin/flags", label: "What students can open", hint: "Switch parts of VIBHA on or off", icon: "toggle", keywords: ["what's live", "flags", "features", "switches", "unlock", "lock"] },
    ],
  },
  {
    title: "Students",
    rows: [
      { href: "/admin/students", label: "All students", hint: "Find a student, their record and access", icon: "users", keywords: ["student", "roster", "people", "roll number"], start: true },
      { href: "/admin/cohorts", label: "Cohorts", hint: "Batches and who is in them", icon: "layers", keywords: ["batch", "cohort", "group"] },
      { href: "/admin/students/add", label: "Add students", hint: "New accounts, by name or from a file", icon: "user", keywords: ["add", "new student", "invite", "enrol", "import", "csv"] },
      { href: "/admin/students/logins", label: "Logins", hint: "Setup links and who never signed in", icon: "key", keywords: ["password", "login", "setup link", "invite"] },
      { href: "/admin/access", label: "Access for many", hint: "Open or close parts for a whole cohort", icon: "key", keywords: ["block", "unblock", "access"] },
      { href: "/admin/activity", label: "Activity", hint: "Who is on, hours and progress", icon: "activity", keywords: ["live", "hours", "engagement", "tracker"] },
      { href: "/admin/pulse", label: "Who needs a nudge", hint: "Quiet students", icon: "heartPulse", keywords: ["quiet", "behind", "nudge", "pulse"] },
      { href: "/admin/people", label: "Enquiries", hint: "People who asked about joining", icon: "radar", keywords: ["pipeline", "leads", "follow up", "crm", "enquiry"] },
      { href: "/admin/enquiries", label: "Enquiry forms", hint: "Forms filled on the website", icon: "clipboardList", keywords: ["enquire", "applications"] },
    ],
  },
  {
    title: "Clinic and OPD",
    rows: [
      { href: "/admin/clinic", label: "Clinic today", hint: "Today's sessions, codes and who came", icon: "calendar", keywords: ["clinic", "today", "qr", "code", "start session"], start: true },
      { href: "/admin/clinic/opd-board", label: "OPD", hint: "OPD steps: teams, numbers, schedule, publish", icon: "stethoscope", keywords: ["opd", "rota", "roster", "morning", "evening"], start: true },
      { href: "/admin/clinic/opd-board/papers", label: "OPD case papers", hint: "Papers to review", icon: "fileCheck", keywords: ["papers", "pdf", "case paper", "upload", "review"] },
      { href: "/admin/clinic/schedule", label: "OPD schedule", hint: "Who goes on which day", icon: "calendar", keywords: ["schedule", "days", "dates away", "time of day"] },
      { href: "/admin/clinic/teams", label: "OPD teams", hint: "Teams, team leads and travel partners", icon: "users", keywords: ["team", "lead", "travel partner"] },
      { href: "/admin/clinic/opd", label: "OPD cases", hint: "Cases students saw", icon: "clipboardList", keywords: ["cases", "case count", "log"] },
      { href: "/admin/clinic/leave", label: "Leave requests", hint: "Approve or turn down leave", icon: "calendarOff", keywords: ["leave", "absent", "holiday"], start: true },
      { href: "/admin/clinic/allowances", label: "Leaves allowed", hint: "How many leaves each student may take", icon: "calendarOff", keywords: ["allowance", "leave limit"] },
      { href: "/admin/clinic/timetable", label: "Sessions", hint: "The timetable and one-off sessions", icon: "calendar", keywords: ["timetable", "session", "class", "add session"] },
      { href: "/admin/clinic/attendance", label: "Attendance", hint: "Mark or fix attendance", icon: "scan", keywords: ["present", "absent", "mark", "scan", "qr"] },
      { href: "/admin/clinic/online", label: "Online classes", hint: "Online sessions and links", icon: "play", keywords: ["zoom", "online", "link"] },
      { href: "/admin/clinic/trackers", label: "Clinic progress", hint: "Hours, cases and logs per student", icon: "chart", keywords: ["tracker", "progress", "logs due"] },
    ],
  },
  {
    title: "Certificates",
    rows: [
      { href: "/admin/credentials/studio", label: "Give a certificate", hint: "Make and send certificates", icon: "award", keywords: ["certificate", "issue", "credential"], start: true },
      { href: "/admin/credentials/issued", label: "Certificates given", hint: "Every certificate sent, and revoke", icon: "award", keywords: ["issued", "revoke", "sent"] },
      { href: "/admin/credentials/requests", label: "Letters, certificates, data", hint: "What students asked for", icon: "fileCheck", keywords: ["letter of recommendation", "lor", "printed certificate", "post", "my data", "request"] },
      { href: "/admin/credentials/types", label: "Certificate types and badges", hint: "The kinds of certificates and badges", icon: "medal", keywords: ["badge", "achievement", "type", "template"] },
      { href: "/admin/credentials/settings", label: "Certificate settings", hint: "Signatures and wording", icon: "settings", keywords: ["signature", "seal"] },
    ],
  },
  {
    title: "Settings",
    rows: [
      { href: "/admin/infra", label: "Usage and AI", hint: "How full storage is, and AI providers", icon: "gauge", keywords: ["infra", "system", "storage", "database", "usage", "limits"] },
      { href: "/admin/management", label: "Admins", hint: "Who can use the admin side", icon: "shieldCheck", keywords: ["staff", "permissions", "view admin"], superOnly: true },
      { href: "/admin/tools", label: "Support key", hint: "A key for support", icon: "wrench", keywords: ["tools", "support"] },
      { href: "/admin/remove", label: "Remove people", hint: "Take someone off VIBHA, or bring them back", icon: "user", keywords: ["delete", "remove", "restore"] },
      { href: "/settings", label: "My settings", hint: "Your own account and display", icon: "settings", keywords: ["account", "password", "dark mode"] },
    ],
  },
  {
    title: "More",
    rows: [
      { href: "/admin/learning", label: "Learning insights", hint: "What the class finds hard", icon: "chart", keywords: ["insights", "weak topics"] },
      { href: "/admin/lab", label: "Lab work", hint: "Practicals and reports", icon: "sparkles", keywords: ["lab", "practical", "experiment"] },
      { href: "/admin/checkins", label: "Wellbeing (anonymous)", hint: "Weekly check-ins, no names", icon: "heartPulse", keywords: ["check-in", "wellbeing"] },
      { href: "/admin/requests", label: "Where people stop", hint: "Pages where people get stuck", icon: "activity", keywords: ["requests", "funnel", "drop off"] },
      { href: "/admin/psychopharm-review", label: "Medicines", hint: "Check the medicine pages", icon: "pill", keywords: ["psychopharm", "drug", "medicine editor"] },
      { href: "/admin/ai-cases", label: "AI cases", hint: "Cases made with AI", icon: "sparkles", keywords: ["ai", "generated"] },
      { href: "/admin/sim-review", label: "Practice sessions", hint: "AI patient sessions to review", icon: "mic", keywords: ["sim", "simulated", "consulting room"] },
      { href: "/admin/wall-reports", label: "Wall reports", hint: "Posts students reported", icon: "flag", keywords: ["report", "wall", "post"] },
      { href: "/admin/calibration", label: "Calibration", hint: "Check how marking agrees", icon: "target", keywords: ["marking", "agreement"] },
      { href: "/admin/cards", label: "Rounds cards", icon: "layers", keywords: ["rounds", "cards"] },
      { href: "/admin/idioms", label: "Idioms", icon: "languages", keywords: ["phrases", "words"] },
      { href: "/admin/corpus/dictate", label: "Corpus", icon: "notebook", keywords: ["dictate", "corpus"] },
      { href: "/admin/modules", label: "Modules", icon: "bookOpen", keywords: ["study modules"] },
    ],
  },
];

/** Every row, in menu order. */
export const ADMIN_MENU_ROWS: AdminMenuRow[] = ADMIN_MENU.flatMap((g) => g.rows);

/** The rows this admin may open (a View Admin does not get Super Admin pages). */
export function adminMenuFor(viewOnly: boolean): AdminMenuGroup[] {
  return ADMIN_MENU.map((g) => ({ ...g, rows: g.rows.filter((r) => !(viewOnly && r.superOnly)) })).filter((g) => g.rows.length);
}

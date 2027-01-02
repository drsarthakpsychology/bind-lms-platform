import type { IconName } from "@/next/kit";
import { fold } from "@/admin/find";

/** Everything Kavya can go to or do, for Find. `also` are other words people use for the same thing. */
export type Place = { id: string; icon: IconName; title: string; sub: string; to: string; also: string; kind: "do" | "place" };
const go = (icon: IconName, title: string, sub: string, to: string, also = ""): Place => ({ id: `${to}|${title}`, icon, title, sub, to, also, kind: "place" });
const act = (icon: IconName, title: string, sub: string, to: string, also = ""): Place => ({ ...go(icon, title, sub, to, also), kind: "do" });

export const FIND_PLACES: Place[] = [
  /* Things to do */
  act("paper", "Read case papers", "Those that wait for you", "/admin/queue?kind=paper", "accept pdf opd cases approve"),
  act("message", "Send a message", "To one, some or all", "/admin/message/new", "send nudge notice whatsapp remind"),
  act("mail", "Make a designed email", "With pictures and a test", "/admin/message/email", "newsletter bulk"),
  act("plus", "Add students", "One by one, or a whole list", "/admin/students/add", "invite new spreadsheet login"),
  act("calendar", "Plan a session", "What, when, where and for whom", "/admin/sessions/edit", "discussion class role play add new timetable"),
  act("video", "Add a lecture", "Get a video in", "/admin/lectures/add", "upload course"),
  act("seat", "Fill a free seat", "Choose who comes", "/admin/opd/seat", "opd place"),
  act("calendar", "Ask for OPD days", "Set dates and seats, then ask", "/admin/opd/ask", "schedule plan round choose"),
  act("check", "Publish the OPD schedule", "Look for mistakes first", "/admin/opd/check", "planner plan"),
  act("certificate", "Give a certificate or badge", "Choose who, then give", "/admin/certificates/give", "award"),
  act("list", "Build a form", "Ask the right questions", "/admin/forms/edit", "survey questions"),
  act("lock", "Close the app for repairs", "With your own words", "/admin/close", "maintenance shut switch off"),
  act("eye", "See the app as a student", "Look without harm", "/admin/as-student", "test mode view"),
  act("trash", "Delete a student or a batch", "For good, with a warning", "/admin/remove", "remove account end"),
  /* Places */
  go("today", "Today", "What needs your yes", "/admin/home", "home waiting queue"),
  go("list", "All that waits", "Every open thing, also what you put off", "/admin/waiting", "queue later done undo take back"),
  go("people", "Students", "Everybody, with cases and days", "/admin/students", "list people roll"),
  go("clinic", "OPD", "Who comes, day by day", "/admin/opd", "clinic month calendar"),
  go("paper", "All case papers", "Any case, its paper and reflection", "/admin/opd/papers", "pdf history accepted"),
  go("leave", "Requests", "Leaves and changes, old and new", "/admin/opd/requests", "leave online day change"),
  go("people", "Teams", "Who works with whom", "/admin/opd/teams", "group partner travel"),
  go("bag", "Before the OPD", "What to bring, steps to the room", "/admin/opd/before", "instructions photos gate"),
  go("settings", "OPD settings", "Times, seats, reminders", "/admin/opd/settings", "rules hours emails cases"),
  go("book", "Teaching", "What is next, and what came back", "/admin/teaching", "lectures tasks"),
  go("calendar", "Sessions", "Discussions, classes, role plays", "/admin/sessions", "attendance timetable"),
  go("video", "Lectures", "Every lecture and who sees it", "/admin/lectures", "course video week"),
  go("pen", "Work to check", "Tasks and written answers", "/admin/work", "review submissions marks homework"),
  go("brain", "The class", "What many get wrong", "/admin/class", "learning progress leaderboard"),
  go("message", "Messages", "Who needs an answer", "/admin/messages", "inbox doubts concerns calls"),
  go("mail", "Emails that did not arrive", "Send again or correct", "/admin/emails", "failed bounced address"),
  go("list", "Forms", "Answers and links", "/admin/forms", "survey"),
  go("today", "This week", "Who was active, in names", "/admin/week", "activity online now numbers"),
  go("people", "Batches", "Running, coming and ended", "/admin/batches", "cohort"),
  go("certificate", "Certificates and letters", "Asked, being made, given", "/admin/certificates", "badge pdf data"),
  go("pen", "Signatures and kinds", "What a certificate looks like", "/admin/certificates/setup", "studio template"),
  go("star", "Enquiries", "Who wants to join", "/admin/enquiries", "leads new people fees"),
  go("book", "Colleges", "Who to call, and how far each one is", "/admin/colleges", "university school partner agreement outreach"),
  go("list", "Numbers of the week", "New people, talks, paid, colleges", "/admin/people/week", "monday funnel leads"),
  go("lock", "What students can open", "Switch parts on or off", "/admin/open", "sections switches features"),
  go("key", "Who can enter this side", "Admins and helpers", "/admin/admins", "team access role"),
  go("clock", "My hours", "When students can reach you", "/admin/hours", "calls days off holiday"),
  go("link", "Your website", "Seats left, price, start, contact", "/admin/website", "homepage public cohort fee announcement address number trained"),
  go("message", "Students' own words", "Read them, choose what the website shows", "/admin/website/words", "testimonials reviews quotes feedback"),
  go("download", "Storage and keys", "How full things are", "/admin/storage", "system space database"),
  go("bell", "Notices", "What happened while you were away", "/notifications", "alerts bell"),
  go("bell", "Which notices reach you", "Sound and kinds", "/notification-settings", "alerts push"),
  go("settings", "This phone", "Look, text, PIN, log out", "/settings", "dark night theme password sign out device"),
  go("more", "More", "Every place that is not a tab", "/admin/more", "menu"),
];

/** Every typed word starts a word of the title, or of the other names. Title matches stand first. */
export function findPlaces(query: string, list: readonly Place[] = FIND_PLACES): Place[] {
  const words = fold(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const starts = (text: string, w: string) => fold(text).split(" ").some((t) => t.startsWith(w));
  return list
    .flatMap((p) => {
      const inTitle = words.every((w) => starts(p.title, w));
      return inTitle || words.every((w) => starts(`${p.title} ${p.sub} ${p.also}`, w)) ? [{ p, n: inTitle ? 0 : 1 }] : [];
    })
    .sort((a, b) => a.n - b.n)
    .map((x) => x.p);
}

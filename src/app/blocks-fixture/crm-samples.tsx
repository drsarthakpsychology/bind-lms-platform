import { AdminPage } from "@/app/(dashboard)/admin/_v2/kit";
import { PersonV2 } from "@/app/(dashboard)/admin/_v2/person";
import { CollegeView } from "@/app/(dashboard)/admin/people/colleges/[id]/college-view";
import { CollegesList } from "@/app/(dashboard)/admin/people/colleges/colleges-list";
import { PersonDesk } from "@/app/(dashboard)/admin/people/[id]/person-desk";
import { PersonQuick } from "@/app/(dashboard)/admin/people/[id]/person-quick";
import { PipelineV2 } from "@/app/(dashboard)/admin/people/pipeline-v2";
import { CrmWeekView } from "@/app/(dashboard)/admin/people/week/week-view";
import { crmAddDays, crmDay, type College } from "@/lib/app-api/contract-crm";
import { personFacts } from "@/lib/crm/person-facts";
import { nowMs, type Person } from "@/lib/crm/stages";

/** Invented people and colleges, for looking at the pages only. */
const today = crmDay(new Date(nowMs()).toISOString());
const at = (n: number) => `${crmAddDays(today, n)}T03:30:00Z`;
const allowance = { configured: true, limit: 100, left: 80 } as never;
const person = (name: string, over: Partial<Person> = {}): Person => ({ key: name, email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`, name, phone: "+91 90000 00001", isStudent: false, isEnquiry: true, stage: "call_done", followUpAt: null, enquiredAt: at(-4), source: "landing", studentId: null, signedIn: false, locked: false, setupDone: false, inviteSentAt: null, emailsSent: 0, opened: false, replied: false, lastContactAt: at(-3), contacted: true, lastSeen: null, paidAt: null, paidAmount: null, cohorts: [], college: null, message: null, ...over });
const people = [
  person("Farah Sheikh", { stage: "fee_shared", followUpAt: at(-2), source: "Instagram" }),
  person("Nitin Rathod", { stage: "new", newEnquiry: true, enquiredAt: at(0), lastContactAt: null }),
  person("Shalini Venkataraghavan Krishnamurthy", { followUpAt: at(0), cameFrom: "past_student" }),
  person("Joel Mathew", { phone: null, followUpAt: at(0), stage: "visit", cameFrom: "college" }),
  person("Prachi Dholakia", { cameFrom: "google_ads" }),
  person("Imran Pathan", { followUpAt: at(2), stage: "fee_shared", cameFrom: "ambassador" }),
  person("Sowmya Raghunath", { followUpAt: at(9), cameFrom: "event" }),
  person("Dhruv Barot", { paidAt: at(-1), paidAmount: 12000 }),
  person("Ruchi Pathak", { stage: "not_interested", lostReason: "distance" }),
];
const college = (name: string, over: Partial<College> = {}): College => ({ id: name, name, city: "North Town", kind: "private_middle", stage: "called", score: { need: 2, door: 1, students: 2, distance: 1, money: 1 }, contact: "Ms. Invented", role: "Head of psychology", phone: "+91 90000 00002", email: "head@example.com", next: null, touched: at(-1), ...over });
const colleges = [
  college("Example College of Arts", { next: today, stage: "mail_sent" }),
  college("Sample Girls College of Science and Commerce", { next: crmAddDays(today, -1), stage: "meeting", score: { need: 2, door: 2, students: 2, distance: 2, money: 1 } }),
  college("Invented University", { stage: "to_call", phone: "", contact: "", role: "", email: "", score: { need: null, door: null, students: null, distance: null, money: null } }),
  college("Sample High School", { stage: "to_call", city: "South Town", kind: "school" }),
  college("Example Institute", { stage: "signed", next: crmAddDays(today, 5) }),
];

export function CrmSample({ s }: { s: string }) {
  if (s === "admin-colleges") return <AdminPage title="Colleges" lead="2 colleges to call today"><CollegesList items={colleges} today={today} canWrite /></AdminPage>;
  if (s === "admin-college") return <CollegeView today={today} page={{ v: 1, canWrite: true, college: colleges[1]!, notes: [{ id: "1", at: at(-1), title: "Meeting", body: null }, { id: "2", at: at(-1), title: "Call", body: "She asks for a one page agreement and a date in the evening." }, { id: "3", at: at(-5), title: "No answer", body: null }] }} />;
  if (s === "admin-crm-week")
    return (
      <AdminPage title="This week" width="reading">
        <CrmWeekView data={{ v: 1, back: 0, from: crmAddDays(today, -5), to: crmAddDays(today, 1), failed: [], lines: [{ key: "new", label: "New enquiries", value: "14", sub: "Website 8, Instagram 3, College 2, Event 1" }, { key: "fast", label: "Answered within 2 hours", value: "9 of 11", sub: "From 11 am to 5 pm, as written down here" }, { key: "talks", label: "Talks", value: "10", sub: null }, { key: "paid", label: "Paid", value: "3", sub: "Website 2, Past student 1" }, { key: "colleges", label: "Colleges reached", value: "12", sub: null }, { key: "dates", label: "Colleges with a next day", value: "4", sub: null }, { key: "lost", label: "Most lost because of", value: "Distance", sub: "2 of 3 with a reason" }] }} />
      </AdminPage>
    );
  if (s === "admin-person") {
    const p = { ...people[0]!, message: "How much are the fees, and can I pay in two parts?" };
    return <PersonV2 name={p.name} lead="Price sent · Instagram" links={null} contact={[]} headerActions={<PersonQuick p={p} today={today} canWrite paymentReady allowance={allowance} />} facts={personFacts(p, true)} actions={<PersonDesk email={p.email} name={p.name} step="price" lost={null} next={crmAddDays(today, 1)} from="instagram" today={today} isStudent={false} crmReady />} timeline={[{ title: "Call", body: "Talked. Works at a school until 4. The evening would suit her.", at: at(-2), when: "2 Jan, 12:10", tone: "ok" }, { title: "Asked about joining (Website)", body: p.message, at: at(-4), when: "31 Dec, 18:20", tone: "ok" }]} />;
  }
  return <AdminPage title="Enquiries" lead="4 people to call today"><PipelineV2 people={people} cohorts={[{ id: "c", name: "Batch 3" }]} canWrite paymentReady allowance={allowance} waiting={0} /></AdminPage>;
}

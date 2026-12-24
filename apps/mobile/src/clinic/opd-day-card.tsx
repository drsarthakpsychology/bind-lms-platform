import { Check, ChevronDown, ChevronUp } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { go } from "@/api/prefetch";
import { T } from "@/ds";
import { blockColors } from "@/ds/blocks";
import { Press } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { inIndia, rangeLabel } from "./logic";
import { alsoWords, OPD_BUTTON, opdDay, opdSteps, PDF_HOW, travelWords, whoWords, type OpdDay, type OpdDayVisit } from "./opd-day";
import type { OpdVisitRound } from "./safe";
import type { OpdVisitStatus } from "./contract";

const STATE: Record<OpdVisitStatus, OpdDayVisit["state"]> = { upcoming: "upcoming", today: "today", to_log: "due", unmarked: "due", sent: "due", logged: "done", absent: "missed", leave: "on_leave" };

/** The card's data from my OPD days. `note`: why the day was sent back. */
export type OpdDayData = OpdDay & { today: string; note: string | null };
export function opdDayData(visits: readonly OpdVisitRound[], today: string, minute: number): OpdDayData | null {
  const days = visits.map((v): OpdDayVisit => ({ id: v.id, date: v.date, start: v.start || null, end: v.end || null, state: v.state ?? STATE[v.status], sent: v.status === "sent", back: v.back, notMarked: v.status === "unmarked", who: v.teamMateNames, travel: v.travelsWith }));
  const day = opdDay(days, today, minute);
  return day && { ...day, today, note: visits.find((v) => v.id === day.id)?.backNote ?? null };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const short = (d: string) => `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`;
const weekday = (d: string) => DAYS[new Date(`${d}T00:00:00Z`).getUTCDay()] ?? "";
function bigDay(date: string, today: string): string {
  const n = Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
  return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : short(date);
}

/** Where the button of each moment opens, on the right day. */
export function opdHref(d: Pick<OpdDay, "moment" | "date" | "id">): string {
  if (d.moment === "before") return `/clinic/leave?day=${d.date}`;
  if (d.moment === "going") return "/clinic/travel?late=1";
  return `/clinic/papers?day=${encodeURIComponent(d.id)}`;
}

/** Send is the main action of the page now: the lesson tile steps back. */
export const opdSendsNow = (d: OpdDay | null | undefined): boolean => d?.moment === "send" || d?.moment === "back";

/**
 * One OPD day, the same on Today, Clinic and My OPD (and on the website): date,
 * time, who comes, who I travel with, and one button that fits the moment.
 * Sending the cases IS asking for attendance, so once the day has begun the
 * card shows the four steps to Present.
 */
export function OpdDayCard({ d, href, testID = "opd-day" }: { d: OpdDayData; /** Where the card itself opens. Left out on My OPD. */ href?: string; testID?: string }) {
  const c = useTheme();
  const k = blockColors(c, "blue");
  const steps = opdSteps(d.moment);
  const act = OPD_BUTTON[d.moment];
  const lime = opdSendsNow(d);
  const travel = travelWords(d.travel);
  const who = whoWords(d.who);
  const label = d.date > d.today ? "Next OPD" : "OPD day";
  const when = d.start && d.end ? inIndia(rangeLabel(d.start, d.end)) : "";
  const big = bigDay(d.date, d.today);
  const whoLine = who ? (travel ? `Also ${who}` : `With ${who}`) : null;
  const fg = { color: k.fg };
  const head = (
    <View style={{ gap: space[2] }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space[2], flexWrap: "wrap" }}>
        <T v="bodyStrong" style={fg}>
          {label}
        </T>
        <T v="small" num style={fg}>
          {when}
        </T>
      </View>
      <T v="display" num style={fg} testID={`${testID}-big`}>
        {big}
      </T>
      <View>
        <T v="small" style={fg}>
          {weekday(d.date)}
        </T>
        {travel ? (
          <T v="bodyStrong" style={fg} testID={`${testID}-travel`}>
            {travel}
          </T>
        ) : null}
        {whoLine ? (
          <T v="small" style={fg} testID={`${testID}-who`}>
            {whoLine}
          </T>
        ) : null}
      </View>
    </View>
  );
  return (
    <View testID={testID} style={{ flexBasis: "100%", flexGrow: 1, borderRadius: layout.radiusLg, backgroundColor: k.bg, padding: space[4], gap: space[3] }}>
      {href ? (
        <Press testID={`${testID}-open`} accessibilityRole="button" accessibilityLabel={[label, big, when, weekday(d.date), travel, whoLine].filter(Boolean).join(". ")} onPress={() => go(href)} scale={0.98}>
          {head}
        </Press>
      ) : (
        head
      )}
      {steps ? (
        <View style={{ gap: space[1] }} testID={`${testID}-steps`}>
          {steps.map((s) => (
            <View key={s.label} accessible accessibilityLabel={`${s.label}${s.state === "done" ? ", done" : s.state === "todo" ? ", to come" : ", now"}`} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
              <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: k.fg, alignItems: "center", justifyContent: "center", opacity: s.state === "todo" ? 0.6 : 1 }}>
                {s.state === "done" ? <Check size={12} strokeWidth={3} color={k.fg} /> : s.state === "now" ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: k.fg }} /> : null}
              </View>
              <T v={s.state === "now" ? "bodyStrong" : "small"} style={{ color: k.fg, flexShrink: 1 }}>
                {s.label}
              </T>
            </View>
          ))}
        </View>
      ) : null}
      {d.moment === "back" ? (
        <T v="bodyStrong" style={fg} testID={`${testID}-back`}>
          {d.note ? `The admin says: ${d.note}` : "Fix the PDF and send it again."}
        </T>
      ) : null}
      {act ? (
        <Press
          testID={`${testID}-act`}
          accessibilityRole="button"
          accessibilityLabel={act}
          onPress={() => go(opdHref(d))}
          scale={0.97}
          innerStyle={{ minHeight: 48, paddingHorizontal: space[4], paddingVertical: space[2], borderRadius: layout.radius, borderWidth: 1.5, borderColor: lime ? "#111111" : k.fg, backgroundColor: lime ? c.lime : "transparent", alignItems: "center", justifyContent: "center" }}
        >
          <T v="bodyStrong" style={{ color: lime ? c.onLime : k.fg, textAlign: "center" }}>
            {act}
          </T>
        </Press>
      ) : null}
      {d.also ? (
        <T v="small" num style={fg} testID={`${testID}-also`}>
          {alsoWords(`${weekday(d.also.date).slice(0, 3)} ${short(d.also.date)}`, d.also.moment)}
        </T>
      ) : null}
    </View>
  );
}

/** Worth keeping, not worth reading each time: one closed line that opens in place. */
export function Closed({ title, children, testID }: { title: string; children: React.ReactNode; testID: string }) {
  const c = useTheme();
  const [open, setOpen] = React.useState(false);
  const Icon = open ? ChevronUp : ChevronDown;
  return (
    <View style={{ gap: space[2] }}>
      <Press testID={testID} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={title} onPress={() => setOpen((x) => !x)} scale={0.98} innerStyle={{ minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[2], paddingHorizontal: space[1] }}>
        <T v="bodyStrong" style={{ flexShrink: 1 }}>
          {title}
        </T>
        <Icon size={20} color={c.muted} />
      </Press>
      {open ? children : null}
    </View>
  );
}

/** "How to make a PDF": closed under Add PDF, a few steps for this kind of phone first. */
export function PdfHowTo({ ios, testID = "pdf-how" }: { ios: boolean; testID?: string }) {
  const phones = ios ? [...PDF_HOW.phones].reverse() : PDF_HOW.phones;
  return (
    <Closed title={PDF_HOW.title} testID={testID}>
      <View style={{ gap: space[3] }}>
        {phones.slice(0, 1).map((p) => (
          <View key={p.name} style={{ gap: space[1] }}>
            {p.steps.map((s, i) => (
              <T key={s} v="small">
                {`${i + 1}. ${s}`}
              </T>
            ))}
          </View>
        ))}
      </View>
    </Closed>
  );
}

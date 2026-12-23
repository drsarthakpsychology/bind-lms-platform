import { router, useLocalSearchParams } from "expo-router";
import { AskHere } from "@/screens/doubts/ask-here";
import { pushOnce } from "@/api/prefetch";
import { ArrowLeftRight, BookOpen, Dumbbell, Layers } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { ApiFailure } from "@/api/errors";
import { Button, Label, QuietEmpty, Row, RowList, RowsSkeleton, Sheet, StillTrying, T, Tint } from "@/ds";
import { openTarget } from "@/nav/targets";
import type { MedDose, MedicinePage, MedSection } from "@/practise/contract";
import { layout, space, useTheme } from "@/theme";
import { Block, Bullets, FoldBlock, JumpChips, LinkCard, LookupScreen, PairTable, PinButton, QuietError, useJump } from "./kit";
import { useMedicineList, useMedicinePage } from "./list";
import { ClassMark } from "./marks";
import { MedicineDiagrams } from "./med-diagrams";
import { DangerSigns, Steps } from "./med-parts";
import { searchMeds } from "./meds";
import { pinnedMeds, recentMeds } from "./pins";

/** "Serotonergic drugs: tramadol, triptans" reads as a label and its detail; a line with no colon is just the label. */
export function splitLine(line: string): { label: string; value: string } {
  const at = line.indexOf(": ");
  return at > 0 && at < 48 ? { label: line.slice(0, at), value: line.slice(at + 2) } : { label: line, value: "" };
}

/**
 * A medicine page, drawn from the server's own plan (GET /library/medicines/:id
 * `sections`, src/lib/meds/page.ts), so it is always the website's page: what
 * it is for, danger signs, what shows in a session, how long it takes, what to
 * tell the family and what makes it different are open; tests, mixes,
 * pregnancy, stopping, how it works and doses are folded with one line showing.
 * A section this build does not know, or one saved on the phone by an older
 * version, is drawn from its plain lines.
 */
export function MedicineScreen() {
  const { id = "", section } = useLocalSearchParams<{ id: string; section?: string }>();
  const q = useMedicinePage(String(id));
  const openedId = q.data?.id;
  React.useEffect(() => {
    if (openedId) recentMeds.add(openedId);
  }, [openedId]);
  if (q.isError && q.data === undefined) {
    const soon = q.error instanceof ApiFailure && q.error.code === "not_found";
    return (
      <LookupScreen testID="medicine-missing">
        {soon ? <QuietEmpty title="Not in the library yet" body="This medicine page arrives in the app soon." action={{ label: "See all medicines", onPress: () => router.replace("/medicines") }} /> : <QuietError error={q.error} what="this medicine" onRetry={() => void q.refetch()} />}
      </LookupScreen>
    );
  }
  if (!q.data) {
    return (
      <LookupScreen testID="medicine-loading">
        <RowsSkeleton rows={8} />
        <StillTrying failed={q.failureCount > 0} />
      </LookupScreen>
    );
  }
  return <MedicinePageView key={q.data.id} page={q.data} jump={section} />;
}

type Sec = MedSection;

/** What is inside one section. */
function Body({ x }: { x: Sec }) {
  switch (x.id) {
    case "warnings":
      return x.parts?.length ? <DangerSigns parts={x.parts} /> : <Bullets items={x.points} tone="alert" />;
    case "timeline":
      return x.steps?.length ? <Steps steps={x.steps} /> : <Bullets items={x.points} />;
    case "interactions":
      // Each line as its own row: what it mixes badly with, then what happens.
      return <PairTable testID="med-interactions" rows={x.points.map(splitLine)} />;
    case "groups":
      return <PairTable testID="med-groups" rows={x.facts.map((g) => ({ label: g.label, value: g.text }))} />;
    case "monitoring":
      return (
        <>
          <Bullets items={x.points} />
          {x.diagrams?.length ? <MedicineDiagrams diagrams={x.diagrams} /> : null}
        </>
      );
    case "how-it-works":
      return (
        <>
          {x.plain ? <T v="reading">{x.plain}</T> : null}
          {x.diagrams.length ? <MedicineDiagrams diagrams={x.diagrams} /> : null}
          {x.clinician ? (
            <Tint style={{ gap: space[1] }}>
              <T v="caption" tone="muted">
                In clinical words
              </T>
              <T>{x.clinician}</T>
            </Tint>
          ) : null}
        </>
      );
    case "doses":
      return (
        <>
          <DoseRows doses={x.doses} />
          {x.forms ? <PairTable rows={[{ label: "Forms", value: x.forms }]} /> : null}
          {x.note ? (
            <T v="caption" tone="muted">
              {x.note}
            </T>
          ) : null}
        </>
      );
    default:
      return <Bullets items={x.points} />;
  }
}

/** Every dose at once, to read a prescription against. Nothing to press, nothing moves. */
function DoseRows({ doses }: { doses: MedDose[] }) {
  const c = useTheme();
  return (
    <View testID="med-doses" style={{ backgroundColor: c.card, borderRadius: layout.radiusLg, paddingHorizontal: space[4] }}>
      {doses.map((d, i) => (
        <View key={`${d.amount}-${i}`} style={{ gap: space[1], paddingVertical: space[4], borderTopWidth: i ? 1 : 0, borderColor: c.hairline }}>
          <T v="bodyStrong" num>
            {d.amount}
          </T>
          <T v="small" tone="muted">
            {`${d.label}. ${d.use}`}
          </T>
          <T>{d.student}</T>
          <T v="small" tone="muted">{`Full dose range: ${d.clinician}`}</T>
        </View>
      ))}
    </View>
  );
}

export function MedicinePageView({ page, jump }: { page: MedicinePage; jump?: string }) {
  const c = useTheme();
  const [open, setOpen] = React.useState<Record<string, boolean>>(() => (jump ? { [jump]: true } : {}));
  const [comparing, setComparing] = React.useState(false);
  const scroll = useJump();
  const jumped = React.useRef(false);

  const at = (s: string) => (e: { nativeEvent: { layout: { y: number } } }) => {
    scroll.at(s)(e);
    if (!jumped.current && jump === s) {
      jumped.current = true;
      setTimeout(() => scroll.go(s), 250);
    }
  };
  const go = (s: string) => {
    setOpen((o) => (o[s] ? o : { ...o, [s]: true }));
    scroll.go(s);
  };

  const uses = page.sections.find((x) => x.id === "uses");
  const rest = page.sections.filter((x) => x.id !== "uses");
  // A page saved by an older version has no `open`: show its sections open.
  const folded = rest.filter((x) => x.open === false);
  const shown = rest.filter((x) => x.open !== false);

  return (
    <>
      <LookupScreen
        testID="medicine"
        jump={scroll}
        gap={space[6]}
        tag={
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
            <ClassMark group={page.group} onField />
            <T v="small" tone="onFieldMuted" style={{ flex: 1 }}>
              {page.cls}
            </T>
          </View>
        }
        title={page.name}
        sub={page.brands.length ? `Brands in India: ${page.brands.join(", ")}` : undefined}
        pin={<PinButton list={pinnedMeds} id={page.id} name={page.name} />}
      >
        <View style={{ gap: space[4] }}>
          {uses ? (
            <View testID="med-section-uses" onLayout={at("uses")}>
              <T v="reading">{`For: ${uses.brief || uses.points.join(", ")}`}</T>
            </View>
          ) : null}
          <JumpChips items={rest.map((x) => ({ id: x.id, name: x.title }))} onJump={go} />
        </View>

        {shown.map((x) =>
          x.id === "warnings" && x.parts?.length ? (
            <View key={x.id} testID={`med-section-${x.id}`} onLayout={at(x.id)}>
              <Body x={x} />
            </View>
          ) : (
            <Block key={x.id} title={x.title} alert={x.id === "warnings"} onLayout={at(x.id)} testID={`med-section-${x.id}`}>
              <Body x={x} />
            </Block>
          ),
        )}

        {/* No wrapper around the folds: each one's place on the page is what a jump scrolls to. */}
        {folded.map((x, i) => (
          <View key={x.id} onLayout={at(x.id)} style={i ? { marginTop: -space[6] } : null}>
            <FoldBlock testID={`med-section-${x.id}`} title={x.title} brief={x.brief} open={!!open[x.id]} onToggle={() => setOpen((o) => ({ ...o, [x.id]: !o[x.id] }))}>
              <Body x={x} />
            </FoldBlock>
          </View>
        ))}

        <AskHere place={{ at: "medicine", page: page.name, path: `/practice/medicines/${page.id}` }} />

        <View style={{ gap: space[2] }}>
          <Label>Go deeper</Label>
          <LinkCard
            items={[
              page.family ? { testID: "med-family", title: `Compare the whole family: ${page.family.name}`, icon: <Layers size={20} color={c.ink} />, onPress: () => pushOnce(`/medicine/class/${encodeURIComponent(page.family!.id)}`) } : null,
              { testID: "med-compare", title: "Compare with one other medicine", icon: <ArrowLeftRight size={20} color={c.ink} />, onPress: () => setComparing(true) },
              page.study ? { testID: "med-study", title: `Learn it in Study: ${page.study.title}`, icon: <BookOpen size={20} color={c.ink} />, onPress: () => openTarget(page.study!.target) } : null,
              { testID: "med-practise", title: "Quiz me on medicines", meta: "How they work, side effects, risky mixes", icon: <Dumbbell size={20} color={c.ink} />, onPress: () => pushOnce("/game/quiz?topic=medicines") },
            ]}
          />
        </View>
        {page.related.length ? (
          <View style={{ gap: space[2] }}>
            <Label>Similar medicines</Label>
            <PairTable rows={page.related.map((r) => ({ label: r.name, value: r.cls, testID: `med-related-${r.id}`, onPress: () => pushOnce(`/medicine/${encodeURIComponent(r.id)}`) }))} />
          </View>
        ) : null}
      </LookupScreen>
      <ComparePicker open={comparing} onClose={() => setComparing(false)} from={{ id: page.id, name: page.name, cls: page.cls, related: page.related.map((r) => r.id) }} />
    </>
  );
}

/** Pick the second medicine for Compare: related ones first, then a search. */
function ComparePicker({ open, onClose, from }: { open: boolean; onClose: () => void; from: { id: string; name: string; cls: string; related: string[] } }) {
  const list = useMedicineList();
  const rows = list.data?.rows ?? [];
  const firsts = rows.filter((r) => from.related.includes(r.id));
  const others = searchMeds(rows, from.cls).filter((r) => r.id !== from.id && !from.related.includes(r.id));
  const pick = (id: string) => {
    onClose();
    pushOnce(`/medicine/compare?a=${encodeURIComponent(from.id)}&b=${encodeURIComponent(id)}`);
  };
  return (
    <Sheet open={open} onClose={onClose} title={`Compare ${from.name} with`} testID="compare-picker">
      <RowList>
        {[...firsts, ...others.slice(0, 6), ...rows.filter((r) => r.id !== from.id && !firsts.includes(r) && !others.includes(r)).slice(0, 4)].map((r) => (
          <Row key={r.id} title={r.name} meta={r.cls} icon={<ClassMark group={r.group} spine />} onPress={() => pick(r.id)} testID={`compare-with-${r.id}`} />
        ))}
      </RowList>
      {!rows.length ? <Button kind="quiet" label="Close" onPress={onClose} /> : null}
    </Sheet>
  );
}

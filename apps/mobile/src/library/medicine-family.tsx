import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { pushOnce } from "@/api/prefetch";
import { ChevronRight } from "lucide-react-native";
import { QuietEmpty, RowsSkeleton, T } from "@/ds";
import type { MedicineClassPage } from "@/practise/contract";
import { Press } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { Block, Bullets, FoldBlock, Loads, LookupScreen, PairTable } from "./kit";
import { useMedicineFamily } from "./list";
import { ClassMark } from "./marks";
import { MedicineDiagrams } from "./med-diagrams";
import { DangerSigns, Steps } from "./med-parts";

/** One family of medicines (route /medicine/class/:id): what they share, once, and how they differ. The website's class page. */
export function MedicineFamilyScreen() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useMedicineFamily(String(id));
  return q.data ? (
    <FamilyView page={q.data} />
  ) : (
    <LookupScreen testID="family-loading">
      <Loads q={q} what="this family" skeleton={<RowsSkeleton rows={8} />} missing={<QuietEmpty title="Not in the library" body="Open Medicines to find it." action={{ label: "See all medicines", onPress: () => pushOnce("/medicines") }} />}>
        {() => null}
      </Loads>
    </LookupScreen>
  );
}

function FamilyView({ page }: { page: MedicineClassPage }) {
  const c = useTheme();
  const [open, setOpen] = React.useState<Record<string, boolean>>({});
  return (
    <LookupScreen testID="family" gap={space[6]} tag={<ClassMark group={page.group} onField />} title={page.name} sub={page.line}>
      <DangerSigns parts={page.danger} />
      <Block title="What you may notice in a session" testID="family-notice">
        <Bullets items={page.notice} />
      </Block>
      <Block title="How they differ" testID="family-rows">
        <View style={{ gap: space[2] }}>
          {page.rows.map((r) => (
            <Press key={r.id} testID={`family-med-${r.id}`} accessibilityRole="button" accessibilityLabel={`${r.name}. Best known for: ${r.best}. Main problem: ${r.problem}. Special check: ${r.check}`} onPress={() => pushOnce(`/medicine/${encodeURIComponent(r.id)}`)} scale={0.98} innerStyle={{ backgroundColor: c.card, borderRadius: layout.radiusLg, padding: space[4], gap: space[1] }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
                <T v="bodyStrong" style={{ flex: 1 }}>
                  {r.name}
                </T>
                <ChevronRight size={18} color={c.muted} />
              </View>
              <T v="small">{`Best known for: ${r.best}`}</T>
              <T v="small">{`Main problem: ${r.problem}`}</T>
              <T v="small">{`Special check: ${r.check}`}</T>
            </Press>
          ))}
        </View>
      </Block>
      <Block title="How it works" testID="family-how">
        <T v="reading">{page.how}</T>
        <MedicineDiagrams diagrams={page.diagrams} />
      </Block>
      <Block title="How long it takes" testID="family-time">
        <Steps steps={page.time} />
      </Block>
      <Block title="Stopping" testID="family-stopping">
        <Bullets items={page.stopping} />
      </Block>
      <View>
        {page.folds.map((f) => (
          <FoldBlock key={f.id} testID={`family-${f.id}`} title={f.title} brief={f.brief} open={!!open[f.id]} onToggle={() => setOpen((o) => ({ ...o, [f.id]: !o[f.id] }))}>
            {f.points.length ? <Bullets items={f.points} /> : null}
            {f.facts.length ? <PairTable rows={f.facts.map((x) => ({ label: x.label, value: x.text }))} /> : null}
          </FoldBlock>
        ))}
      </View>
    </LookupScreen>
  );
}

import { useQuery } from "@tanstack/react-query";
import { pushOnce } from "@/api/prefetch";

import { GitCompareArrows, Layers, Pin } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { Label, QuietEmpty, Row, RowList, RowsSkeleton, Screen, screenList, StillTrying, T, TabRow, Filters, filterGroup } from "@/ds";
import { Enter } from "@/motion";
import { SoonState } from "@/practise/soon";
import type { MedicineClassPage, MedicineList, MedicinePage, ReferenceHome } from "@/practise/contract";
import { layout, space, useTheme } from "@/theme";
import { LinkCard, QuietError, SearchField } from "./kit";
import { ClassMark } from "./marks";
import { searchMeds } from "./meds";
import { pinnedMeds, recentMeds } from "./pins";

/** The website page that lists the medicines (there is no /library page). */
export const MEDICINES_WEB = "/practice/medicines";

export const libraryKeys = { list: ["library", "medicines"] as const, med: (id: string) => ["library", "medicine", id] as const, family: (id: string) => ["library", "medicine-family", id] as const };
/** GET /library/medicines: every medicine, searched on the phone (the website's rule). */
export const useMedicineList = () => useQuery({ queryKey: libraryKeys.list, queryFn: () => api.get<MedicineList>("/library/medicines"), staleTime: 60 * 60_000 });
/** GET /library/reference: the website's grouping by what each medicine acts on (mechanismIndex), read only when "By how they work" is open. */
export const useByMechanism = (enabled: boolean) => useQuery({ queryKey: ["library", "reference"], queryFn: () => api.get<ReferenceHome>("/library/reference"), staleTime: 60 * 60_000, enabled });

export type MechanismGroup = { tag: string; items: { m: MedRow; q: string | null }[] };
/** The server's groups, matched to the app's medicine rows by slug or name. Medicines the app does not list are left out, and so are groups left empty. */
export function mechanismGroups(home: ReferenceHome | undefined, rows: readonly MedRow[]): MechanismGroup[] {
  if (!home) return [];
  const byKey = new Map<string, MedRow>();
  for (const r of rows) {
    byKey.set(r.id.toLowerCase(), r);
    byKey.set(r.name.trim().toLowerCase(), r);
  }
  return home.byMechanism
    .map((g) => {
      const seen = new Set<string>();
      const items: MechanismGroup["items"] = [];
      for (const d of g.drugs) {
        const m = byKey.get(d.slug.toLowerCase()) ?? byKey.get(d.name.trim().toLowerCase());
        if (m && !seen.has(m.id)) {
          seen.add(m.id);
          items.push({ m, q: d.qualifier });
        }
      }
      return { tag: g.tag, items };
    })
    .filter((g) => g.items.length);
}

export const useMedicinePage = (id: string) => useQuery({ queryKey: libraryKeys.med(id), queryFn: () => api.get<MedicinePage>(`/library/medicines/${encodeURIComponent(id)}`), staleTime: 60 * 60_000, enabled: !!id });

/** GET /library/medicines/classes/:id: one family of medicines. */
export const useMedicineFamily = (id: string) => useQuery({ queryKey: libraryKeys.family(id), queryFn: () => api.get<MedicineClassPage>(`/library/medicines/classes/${encodeURIComponent(id)}`), staleTime: 60 * 60_000, enabled: !!id });

type MedRow = MedicineList["rows"][number];
type Family = NonNullable<MedicineList["families"]>[number];
type By = "class" | "how";

/** One line of the medicine list: a heading (a class, or what they act on), a family page, or a medicine row. */
type Item = { k: "head"; key: string; el: React.ReactElement; first: boolean } | { k: "family"; key: string; f: Family; first: boolean } | { k: "med"; key: string; m: MedRow; prefix: string; q?: string; first: boolean };

/** The six families, then any group the server adds, each under its name. */
function classItems(groups: string[], rows: MedRow[], group: string, families: readonly Family[]): Item[] {
  const names = group === "All" ? [...groups, ...Array.from(new Set(rows.map((r) => r.group))).filter((g) => !groups.includes(g))] : [group];
  const out: Item[] = [];
  for (const g of names) {
    const items = rows.filter((r) => r.group === g);
    if (!items.length) continue;
    out.push({ k: "head", key: `class-${g}`, first: !out.length, el: <View testID={`class-${g}`}><Label>{`${g} · ${items.length}`}</Label></View> });
    const own = families.filter((f) => f.group === g);
    own.forEach((f, i) => out.push({ k: "family", key: `family-${f.id}`, f, first: i === 0 }));
    items.forEach((m, i) => out.push({ k: "med", key: `med-${m.id}`, m, prefix: "med", first: i === 0 && !own.length }));
  }
  return out;
}

/**
 * Medicines, opened from the Notes tab (route /medicines). Search first, then
 * browse two ways: by class (the six groups, each with its family page on top) or by how they work (what each
 * medicine acts on). Pinned and recently opened sit on top. Nothing is hidden
 * or cut, and nothing in a dose line moves. The rows are one virtualised list
 * (the library is long): only the rows on screen are drawn.
 */
export function LibraryScreen() {
  const c = useTheme();
  const q = useMedicineList();
  const [text, setText] = React.useState("");
  const [by, setBy] = React.useState<By>("class");
  const [group, setGroup] = React.useState("All");
  const pinned = pinnedMeds.use();
  const recentIds = recentMeds.use();
  const all = React.useMemo(() => q.data?.rows ?? [], [q.data]);
  const found = React.useMemo(() => searchMeds(all, text), [all, text]);
  const soon = q.error instanceof ApiFailure && q.error.code === "not_found";
  const searching = !!text.trim();
  const browsing = !!q.data && !!all.length && !searching;
  const how = useByMechanism(browsing && by === "how");
  const howGroups = React.useMemo(() => mechanismGroups(how.data, all), [how.data, all]);
  const row = (m: MedRow, prefix = "med", qualifier?: string) => (
    <Row
      key={`${prefix}-${m.id}`}
      testID={`${prefix}-${m.id}`}
      icon={<ClassMark group={m.group} spine />}
      title={m.name}
      meta={qualifier ? `${m.cls} · ${qualifier}` : [m.line, m.brands.slice(0, 2).join(", ")].filter(Boolean).join(" · ")}
      accessibilityLabel={`${m.name}. ${qualifier ? `${m.cls}, ${qualifier}` : `${m.cls}. For ${m.line}`}${pinned.includes(m.id) ? ". Pinned" : ""}`}
      trailing={pinned.includes(m.id) ? <Pin size={16} color={c.muted} fill={c.muted} accessibilityLabel="Pinned" /> : undefined}
      chevron={false}
      onPress={() => pushOnce(`/medicine/${encodeURIComponent(m.id)}`)}
    />
  );
  const byId = (ids: string[]) => ids.map((id) => all.find((r) => r.id === id)).filter((r): r is MedRow => !!r);
  const pins = byId(pinned);
  const recent = byId(recentIds)
    .filter((r) => !pinned.includes(r.id))
    .slice(0, 3);
  const n = q.data?.rows.length;
  const howReady = by === "how" && !how.isLoading && !(how.isError && !how.data) && howGroups.length > 0;

  const items = React.useMemo((): Item[] => {
    if (!q.data || !all.length) return [];
    if (searching) return found.map((m, i) => ({ k: "med", key: `med-${m.id}`, m, prefix: "med", first: i === 0 }));
    if (by === "class") return classItems(q.data.groups, all, group, q.data.families ?? []);
    if (!howReady) return [];
    const out: Item[] = [];
    howGroups.forEach((g, i) => {
      out.push({
        k: "head",
        key: `how-${i}`,
        first: i === 0,
        el: (
          <View testID={`how-${i}`} style={{ backgroundColor: c.card, borderRadius: layout.radius, paddingVertical: space[3], paddingHorizontal: space[4], gap: 2 }}>
            <T v="bodyStrong" accessibilityRole="header">
              {g.tag}
            </T>
          </View>
        ),
      });
      g.items.forEach((x, j) => out.push({ k: "med", key: `how-${i}-${x.m.id}`, m: x.m, prefix: `how-${i}`, q: x.q ?? undefined, first: j === 0 }));
    });
    return out;
  }, [q.data, all, searching, found, by, group, howReady, howGroups, c.card]);

  const list = screenList<Item>({
    data: items,
    keyOf: (x) => x.key,
    typeOf: (x) => x.k,
    render: (x) =>
      x.k === "head" ? (
        <View style={{ paddingTop: x.first ? 0 : space[5], paddingBottom: space[2] }}>{x.el}</View>
      ) : (
        <View style={x.first ? null : { borderTopWidth: 1, borderColor: c.hairline }}>
          {x.k === "family" ? <Row testID={`family-${x.f.id}`} icon={<Layers size={20} color={c.link} />} title={`All about ${x.f.name}`} meta={x.f.line} onPress={() => pushOnce(`/medicine/class/${encodeURIComponent(x.f.id)}`)} /> : row(x.m, x.prefix, x.q)}
        </View>
      ),
    after: browsing ? <LinkCard items={[{ testID: "library-compare", title: "Compare two medicines", meta: "Side by side, fact by fact", icon: <GitCompareArrows size={20} color={c.ink} />, onPress: () => pushOnce("/medicine/compare") }]} /> : undefined,
  });

  return (
    <Screen area="library" title="Medicines" lead={n ? `${n} medicines, for learning` : "What they are for, danger signs, what you may notice"} testID="library" gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching} list={list}>
      <View style={{ gap: space[3] }}>
        <SearchField testID="library-search" value={text} onChange={setText} placeholder="Name, brand, group or condition" label="Search medicines by name, brand, group or use" />
        {q.data && !searching ? (
          <TabRow
            tabs={[
              { id: "class", name: "By class" },
              { id: "how", name: "By how they work" },
            ]}
            value={by}
            onChange={setBy}
          />
        ) : null}
      </View>
      {q.isError && q.data === undefined ? (
        soon ? (
          <SoonState web={MEDICINES_WEB} />
        ) : (
          <QuietError error={q.error} what="the medicine library" onRetry={() => void q.refetch()} />
        )
      ) : !q.data ? (
        <View style={{ gap: space[3] }}>
          <RowsSkeleton rows={9} />
          <StillTrying failed={q.failureCount > 0} />
        </View>
      ) : !all.length ? (
        <QuietEmpty sketch="book" title="The medicine library opens soon" body="Medicine pages show up here as they are added." testID="library-none" />
      ) : searching ? (
        found.length ? (
          <T v="label" tone="muted" num testID="library-count" accessibilityLiveRegion="polite" style={{ paddingHorizontal: space[1] }}>
            {`${found.length} ${found.length === 1 ? "match" : "matches"}`}
          </T>
        ) : (
          <QuietEmpty sketch="search" title="No medicine by that name" body="Check the spelling, or try the brand name or the condition." action={{ label: "Clear the search", onPress: () => setText("") }} testID="library-empty" />
        )
      ) : (
        <>
          {pins.length ? (
            <Enter i={0} style={{ gap: space[2] }}>
              <Label>Pinned</Label>
              <RowList bare>{pins.map((m) => row(m, "pinned"))}</RowList>
            </Enter>
          ) : null}
          {recent.length ? (
            <Enter i={1} style={{ gap: space[2] }}>
              <Label>Recently opened</Label>
              <RowList bare>{recent.map((m) => row(m, "recent"))}</RowList>
            </Enter>
          ) : null}
          {by === "class" ? (
            <Filters testID="library-filter" groups={[filterGroup({ label: "Class", testID: "library-class", options: [{ id: "All", name: "All" }, ...q.data.groups.map((g) => ({ id: g, name: g, mark: <ClassMark group={g} size={10} /> }))], value: group, onChange: setGroup })]} />
          ) : how.isLoading ? (
            <RowsSkeleton />
          ) : how.isError && !how.data ? (
            <QuietError what="the groups" error={how.error} onRetry={() => void how.refetch()} testID="how-error" />
          ) : !howGroups.length ? (
            <QuietEmpty title="Not grouped yet" body="Browse by class for now. Each medicine page has How it works." testID="how-empty" />
          ) : (
            <T v="small" tone="muted" testID="how-note">
              Grouped by what each medicine acts on. A medicine with more than one target shows under each.
            </T>
          )}
        </>
      )}
    </Screen>
  );
}

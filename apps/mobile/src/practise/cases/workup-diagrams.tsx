/**
 * The debrief drawings for a Daily case work-up on the phone: the illness
 * timeline and the family tree. The same layout as the website
 * (src/app/(dashboard)/practice/daily/case-diagrams.tsx), drawn with the
 * app's port of the sketch kit.
 */
import * as React from "react";
import { View } from "react-native";
import { G, Rect } from "react-native-svg";

import { T } from "@/ds";
import { space, useTheme } from "@/theme";
import { C, E, L, Label, Pg, R, SketchSheet, wrap } from "@/sketch/ink";
import type { GenoPerson } from "../types";

const TL_W = 360;

export function CaseTimeline({ items, name }: { items: { when: string; what: string }[]; name: string }) {
  const rows = items.map((x) => ({ when: wrap(x.when, 250, 14), what: wrap(x.what, 250, 13, false) }));
  const tops = rows.reduce<number[]>((acc, _r, i) => [...acc, i === 0 ? 28 : acc[i - 1]! + rows[i - 1]!.when.length * 16 + rows[i - 1]!.what.length * 15 + 18], []);
  const last = rows[rows.length - 1];
  const h = (tops[tops.length - 1] ?? 28) + (last ? last.when.length * 16 + last.what.length * 15 + 18 : 0) + 4;
  return (
    <SketchSheet name="case-timeline" w={TL_W} h={h} label={`Timeline of ${name}'s illness: ${items.map((x) => `${x.when}, ${x.what}`).join("; ")}`}>
      <L k="tl-spine" x1={44} y1={18} x2={44} y2={h - 14} stroke={C.soft} sw={2} />
      {rows.map((r, i) => {
        const top = tops[i]!;
        const end = i === rows.length - 1;
        return (
          <G key={i}>
            <E k={`tl-dot-${i}`} cx={44} cy={top - 5} w={end ? 16 : 12} h={end ? 16 : 12} stroke={end ? C.blue : C.ink} fill={end ? C.lime : C.paper} fillStyle="solid" sw={1.6} />
            <Label x={66} y={top} lines={r.when} size={14} color={end ? C.blue : C.ink} />
            <Label x={66} y={top + r.when.length * 16} lines={r.what} size={13} bold={false} />
          </G>
        );
      })}
    </SketchSheet>
  );
}

const COL = 128;
const ROW = 132;
const S = 34;

export function CaseGenogram({ people, links, name }: { people: GenoPerson[]; links: { couple: [string, string]; kids: string[] }[]; name: string }) {
  const gens = [...new Set(people.map((p) => p.gen))].sort();
  const byGen = gens.map((g) => people.filter((p) => p.gen === g));
  const most = Math.max(1, ...byGen.map((r) => r.length));
  const w = Math.max(TL_W, most * COL + 24);
  const pos = new Map<string, { x: number; y: number }>();
  byGen.forEach((row, gi) => {
    const left = (w - row.length * COL) / 2 + COL / 2;
    row.forEach((p, i) => pos.set(p.id, { x: left + i * COL, y: 40 + gi * ROW }));
  });
  const h = 40 + (gens.length - 1) * ROW + 84;
  const theme = useTheme();
  const described = people.map((p) => `${p.label}${p.patient ? " (the patient)" : ""}${p.dead ? ", died" : ""}${p.affected ? ", with a relevant illness" : ""}`).join("; ");
  return (
    <View style={{ gap: space[2] }}>
      <SketchSheet name="case-genogram" w={w} h={h} label={`Family tree for ${name}: ${described}`}>
        {links.map((l, i) => {
          const a = pos.get(l.couple[0]);
          const b = l.couple[1] ? pos.get(l.couple[1]) : undefined;
          const kids = l.kids.map((k) => pos.get(k)).filter((x): x is { x: number; y: number } => !!x);
          const top = a && b ? { x: (a.x + b.x) / 2, y: a.y } : (a ?? b);
          if (!top) return null;
          const drop = kids.length ? kids[0]!.y - ROW / 2 + 6 : top.y;
          const xs = [top.x, ...kids.map((k) => k.x)];
          return (
            <G key={i}>
              {a && b ? <L k={`gc-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} sw={1.6} /> : null}
              {kids.length ? (
                <>
                  <L k={`gv-${i}`} x1={top.x} y1={top.y} x2={top.x} y2={drop} sw={1.4} />
                  <L k={`gh-${i}`} x1={Math.min(...xs)} y1={drop} x2={Math.max(...xs)} y2={drop} sw={1.4} />
                  {kids.map((k, j) => (
                    <L key={j} k={`gk-${i}-${j}`} x1={k.x} y1={drop} x2={k.x} y2={k.y - S / 2} sw={1.4} />
                  ))}
                </>
              ) : null}
            </G>
          );
        })}
        {people.map((p) => {
          const at = pos.get(p.id)!;
          const stroke = p.patient ? C.blue : C.ink;
          const sw = p.patient ? 3 : 1.8;
          const fill = p.affected ? C.soft : undefined;
          return (
            <G key={p.id}>
              <Rect x={at.x - S / 2 - 2} y={at.y - S / 2 - 2} width={S + 4} height={S + 4} fill={theme.sk.paper} />
              {p.sex === "m" ? (
                <R k={`g-${p.id}`} x={at.x - S / 2} y={at.y - S / 2} w={S} h={S} stroke={stroke} sw={sw} fill={fill} fillStyle="hachure" gap={5} />
              ) : p.sex === "f" ? (
                <E k={`g-${p.id}`} cx={at.x} cy={at.y} w={S} h={S} stroke={stroke} sw={sw} fill={fill} fillStyle="hachure" gap={5} />
              ) : (
                <Pg k={`g-${p.id}`} pts={[[at.x, at.y - S / 2], [at.x + S / 2, at.y], [at.x, at.y + S / 2], [at.x - S / 2, at.y]]} stroke={stroke} sw={sw} fill={fill} fillStyle="hachure" gap={5} />
              )}
              {p.dead ? (
                <>
                  <L k={`gd1-${p.id}`} x1={at.x - S / 2 - 4} y1={at.y - S / 2 - 4} x2={at.x + S / 2 + 4} y2={at.y + S / 2 + 4} sw={1.6} />
                  <L k={`gd2-${p.id}`} x1={at.x + S / 2 + 4} y1={at.y - S / 2 - 4} x2={at.x - S / 2 - 4} y2={at.y + S / 2 + 4} sw={1.6} />
                </>
              ) : null}
              <Label x={at.x} y={at.y + S / 2 + 16} lines={wrap(p.label, COL - 10, 12).slice(0, 3)} size={12} anchor="middle" bold={!!p.patient} color={p.patient ? C.blue : C.ink} />
            </G>
          );
        })}
      </SketchSheet>
      <T v="caption" tone="muted">
        Square male, circle female, shaded a relevant illness, crossed died, blue the patient.
      </T>
    </View>
  );
}

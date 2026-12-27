import { Cast } from "../../../public/front/people.js";
import { Kit } from "../../../public/front/rooms.js";

/** The pen of the small drawings (./learn-art.ts, ./topic-art.ts): one thick line, flat colours, our own people. */
export const K = Kit;
export const S = Cast.S as (d: string, fill: string, w?: number) => string;
export const L = Cast.L as (d: string, color?: string, w?: number, o?: number) => string;
export const INK = "#10131f";
export const BLUE = "#1f35e0";
export const P = Cast.PEOPLE as unknown as Record<string, Record<string, unknown>>;
export type Drawn = { box: string; draw: () => string };
export type Pose = Record<string, number>;
export const who = (name: string, face: string, x: number, y: number, s: number, pose?: Pose) => Cast.markup(name, { face, pose, x, y, s, arms: [] });
export const bg = (c: string, low?: string) => K.R(-10, -10, 400, 300, c) + (low ? K.R(-10, 150, 400, 160, low) : "");
export const dot = (x: number, y: number, r: number, f: string, w = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
export const box = (x: number, y: number, w: number, h: number, f: string, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${INK}" stroke-width="5"/>`;
export const say = (x: number, y: number, w: number, h: number, f = "#fff") => S(`M${x + 14},${y}h${w - 28}q14,0 14,14v${h - 28}q0,14 -14,14h${-(w - 62)}l-20,20v-20h-14q-14,0 -14,-14v${-(h - 28)}q0,-14 14,-14Z`, f);

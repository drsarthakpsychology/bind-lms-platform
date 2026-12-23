import { BookOpen, Brain, CalendarCheck2, DoorOpen, Gauge, Hospital, ListChecks, MessagesSquare, ScanEye, Search, Sun, Swords, Target, Timer, Trophy, Wand2 } from "lucide-react-native";
import * as React from "react";

import type { Icon } from "./catalog";

export const ICONS: Record<Icon, typeof Timer> = {
  timer: Timer,
  scan: ScanEye,
  hospital: Hospital,
  swords: Swords,
  door: DoorOpen,
  sun: Sun,
  search: Search,
  chat: MessagesSquare,
  gauge: Gauge,
  wand: Wand2,
  target: Target,
  brain: Brain,
  book: BookOpen,
  trophy: Trophy,
  list: ListChecks,
  again: CalendarCheck2,
};

export function EntryIcon({ icon, size = 20, color }: { icon: Icon; size?: number; color: string }) {
  const C = ICONS[icon];
  return <C size={size} color={color} />;
}

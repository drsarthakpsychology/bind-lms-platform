"use client";

import * as React from "react";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, btn, control } from "../../_v2/kit";
import { inOrder, type Slot } from "./lecture-order-edit";

/**
 * "Move to": put one lecture at an exact week and place in one step (lecture
 * 30 to the top of week 1 without 29 single moves). Works on phones and with
 * the keyboard, where dragging does not.
 */
export function MoveToDialog({ lecture, slots, onMove, onClose }: { lecture: { id: string; title: string }; slots: readonly Slot[]; onMove: (week: number, place: number) => void; onClose: () => void }) {
  const sorted = React.useMemo(() => inOrder(slots), [slots]);
  const me = sorted.find((s) => s.id === lecture.id);
  const lastWeek = sorted.length ? Math.max(...sorted.map((s) => s.week)) : 1;
  const [week, setWeek] = React.useState(me?.week ?? 1);
  // Places in the chosen week, counted without this lecture.
  const others = sorted.filter((s) => s.week === week && s.id !== lecture.id).length;
  const nowPlace = me ? sorted.filter((s) => s.week === me.week).findIndex((s) => s.id === lecture.id) + 1 : 1;
  const [place, setPlace] = React.useState(nowPlace);
  const at = Math.min(Math.max(1, place), others + 1);
  const same = me?.week === week && at === nowPlace;
  const weeks = Array.from({ length: lastWeek + 1 }, (_, i) => i + 1);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form
          className="flex min-w-0 flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!same) onMove(week, at);
            else onClose();
          }}
        >
          <DialogHeader>
            <DialogTitle>Move lecture</DialogTitle>
            <DialogDescription className="[overflow-wrap:anywhere]">{lecture.title}</DialogDescription>
          </DialogHeader>
          <div className="grid min-w-0 grid-cols-2 gap-3">
            <Field label="Week">
              <select
                value={week}
                onChange={(e) => {
                  const w = Number(e.target.value);
                  setWeek(w);
                  // A new week: last place by default, which is where a moved lecture usually belongs.
                  setPlace(w === me?.week ? nowPlace : sorted.filter((s) => s.week === w && s.id !== lecture.id).length + 1);
                }}
                className={control}
              >
                {weeks.map((w) => (
                  <option key={w} value={w}>
                    Week {w}
                    {w === lastWeek + 1 ? " (new)" : ""}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Place in the week">
              <select value={at} onChange={(e) => setPlace(Number(e.target.value))} className={control}>
                {Array.from({ length: others + 1 }, (_, i) => i + 1).map((p) => (
                  <option key={p} value={p}>
                    {p === 1 ? "1, first" : p === others + 1 ? `${p}, last` : p}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <DialogFooter>
            <button type="button" className={btn.quiet} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={btn.primary} disabled={same}>
              Move
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

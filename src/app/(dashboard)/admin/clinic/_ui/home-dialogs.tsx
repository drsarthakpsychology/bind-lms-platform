"use client";

import * as React from "react";
import { CalendarDays, Plus } from "lucide-react";

import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { ClinicSession } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { btn } from "../../_v2/kit";
import { NewSession, type SessionDayActions } from "./session-day";
import { SessionCalendar } from "./session-calendar";

type CalendarProps = React.ComponentProps<typeof SessionCalendar>;

/**
 * Clinic home's Calendar button: the session calendar opens on demand, in a
 * dialog, instead of filling the page. Picking a day closes it (the page
 * then shows that day); moving between months keeps it open.
 */
export function CalendarButton({ open: startOpen = false, ...props }: CalendarProps & { open?: boolean }) {
  const [open, setOpen] = React.useState(startOpen);
  const [shownFor, setShownFor] = React.useState(props.date);
  if (shownFor !== props.date) {
    setShownFor(props.date);
    setOpen(false);
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={btn.quiet} data-testid="clinic-calendar-open">
          <CalendarDays aria-hidden /> Calendar
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogTitle className="type-body font-semibold">Calendar</DialogTitle>
        <SessionCalendar {...props} />
      </DialogContent>
    </Dialog>
  );
}

/** Clinic home's Add session: a short form in a dialog. One day by default; weekly only when picked under More options. */
export function AddSessionButton({ cohortId, date, today, last, add }: { cohortId: string; date: string; today: string; last: ClinicSession | null; add: SessionDayActions["addSession"] }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={cn(btn.primary)} data-testid="clinic-add-session">
          <Plus aria-hidden /> Add session
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogTitle className="sr-only">Add session</DialogTitle>
        {open ? <NewSession cohortId={cohortId} date={date} today={today} last={last} add={add} startOpen={!last} onClose={() => setOpen(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

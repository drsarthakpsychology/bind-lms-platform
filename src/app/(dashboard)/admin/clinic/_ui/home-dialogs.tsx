"use client";

import * as React from "react";
import { CalendarDays, Plus } from "lucide-react";

import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { ClinicSession } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { btn } from "../../_v2/kit";
import { NewSession, type SessionDayActions } from "./session-day";
import { SessionCalendar } from "./session-calendar";

/** 1280px and up: the calendar is on the page. null until the browser has said. */
function useCalendarOnPage(): boolean | null {
  return React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(min-width: 1280px)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(min-width: 1280px)").matches,
    () => null,
  );
}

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
  const onPage = useCalendarOnPage();
  if (onPage) return null;
  return (
    <Dialog open={open && onPage === false} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={cn(btn.quiet, "xl:hidden")} data-testid="clinic-calendar-open">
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

/** The same calendar, open on the page beside today's list, where there is room for it. */
export function CalendarOnPage(props: CalendarProps) {
  const onPage = useCalendarOnPage();
  return (
    <section aria-label="Calendar" className="hidden min-h-96 min-w-0 xl:block">
      {onPage ? <SessionCalendar {...props} /> : null}
    </section>
  );
}

/** Clinic home's Add session: a short form in a dialog. One day by default; weekly only when picked under More options. */
export function AddSessionButton({ cohortId, date, today, last, add, quiet = false }: { /** A session is on or comes today: its own button is the main one. */ quiet?: boolean; cohortId: string; date: string; today: string; last: ClinicSession | null; add: SessionDayActions["addSession"] }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={quiet ? btn.quiet : btn.primary} data-testid="clinic-add-session">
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

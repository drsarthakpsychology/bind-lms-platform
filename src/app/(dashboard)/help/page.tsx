import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { activeCohortFor, bookingsReady, loadMyBookings, takenSlots } from "@/lib/appointments/data";
import { bookableDates, istDate, SLOT_TIMES } from "@/lib/appointments/slots";
import { ToolHeader } from "@/components/help/tool-header";
import { BookingPanel } from "./booking-panel";

export const metadata: Metadata = { title: "Help" };
export const dynamic = "force-dynamic";

/**
 * Student Help: book a call with the team, and see the status of your calls.
 * Booking is for students in a running batch. Admins see the same form with a
 * note pointing to the review page.
 */
export default async function HelpPage() {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  const me = session.profile;
  const isAdmin = me.role === "admin" || me.role === "view_admin";

  const ready = await bookingsReady();
  const cohort = isAdmin ? null : await activeCohortFor(me.id);
  const today = istDate();
  const dates = bookableDates(today);
  const taken = ready ? await takenSlots(today) : new Set<string>();
  const bookings = ready ? await loadMyBookings(me.id) : [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ToolHeader
        eyebrow="Help"
        title="Book a call"
        tip={{
          id: "help-call",
          steps: ["Pick a day and a time that suit you.", "We review it and either confirm or let you know it could not be arranged."],
        }}
      >
        {isAdmin ? (
          <Link href="/admin/appointments" className="min-h-11 rounded-md border-2 border-foreground bg-card px-3 text-sm font-bold text-foreground">
            Review bookings
          </Link>
        ) : null}
      </ToolHeader>

      <BookingPanel
        isAdmin={isAdmin}
        ready={ready}
        cohortName={cohort?.name ?? null}
        dates={dates}
        times={[...SLOT_TIMES]}
        taken={[...taken]}
        bookings={bookings}
      />
    </div>
  );
}

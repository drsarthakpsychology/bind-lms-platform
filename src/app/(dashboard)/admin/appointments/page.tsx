import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarCheck, PhoneCall } from "lucide-react";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { bookingsReady, loadAdminBookings, type Booking, type BookingStatus } from "@/lib/appointments/data";
import { formatDate, formatTime } from "@/lib/appointments/slots";
import { PageHeader } from "@/components/design-system/page-header";
import { EmptyState } from "@/components/design-system/empty-state";
import { cn } from "@/lib/utils";
import { DecideButtons } from "./appointment-actions";

export const metadata: Metadata = { title: "Call bookings" };
export const dynamic = "force-dynamic";

const STATUS_TONE: Record<BookingStatus, string> = {
  pending: "border-foreground bg-status-pending-bg text-status-pending-fg",
  accepted: "border-foreground bg-status-success-bg text-status-success-fg",
  rejected: "border-foreground/30 bg-status-alert-bg text-status-alert-fg",
  completed: "border-foreground/30 bg-muted text-muted-foreground",
};
const STATUS_LABEL: Record<BookingStatus, string> = { pending: "Pending", accepted: "Scheduled", rejected: "Rejected", completed: "Completed" };

const digits = (p: string | null) => (p ?? "").replace(/\D/g, "").replace(/^0+/, "");

/**
 * Call bookings. Students ask for a call from Help; here the admin reviews
 * each request, accepts or rejects it, and marks scheduled calls done. Accepted
 * bookings stay under "Scheduled calls"; rejected and completed ones are kept
 * below as the record.
 */
export default async function AdminAppointmentsPage() {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const canWrite = isSuperAdmin(me);

  const ready = await bookingsReady();
  const bookings = ready ? await loadAdminBookings() : [];
  const pending = bookings.filter((b) => b.status === "pending").sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const scheduled = bookings.filter((b) => b.status === "accepted").sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const decided = bookings.filter((b) => b.status === "rejected" || b.status === "completed").sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${b.time}`));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Review"
        title="Call bookings"
        description={`${pending.length} waiting · ${scheduled.length} scheduled · ${decided.length} decided.`}
      />

      {!ready ? (
        <p className="rounded-2xl border-2 border-foreground bg-card p-4 text-sm">Call booking is not set up yet (database step 2026_12_29_opd_call_booking.sql).</p>
      ) : null}

      <section aria-labelledby="pending" className="space-y-3">
        <h2 id="pending" className="flex items-center gap-2 text-h3">
          <PhoneCall className="size-5 text-link" aria-hidden /> New requests
          <span className="font-normal tabular-nums text-muted-foreground">({pending.length})</span>
        </h2>
        {pending.length ? (
          <BookingList bookings={pending} canWrite={canWrite} kind="pending" />
        ) : (
          <EmptyState row icon={<PhoneCall className="size-4" />} title="No new requests" description="New call requests land here." />
        )}
      </section>

      <section aria-labelledby="scheduled" className="space-y-3">
        <h2 id="scheduled" className="flex items-center gap-2 text-h3">
          <CalendarCheck className="size-5 text-link" aria-hidden /> Scheduled calls
          <span className="font-normal tabular-nums text-muted-foreground">({scheduled.length})</span>
        </h2>
        {scheduled.length ? (
          <BookingList bookings={scheduled} canWrite={canWrite} kind="accepted" />
        ) : (
          <EmptyState row icon={<CalendarCheck className="size-4" />} title="Nothing scheduled" description="Accepted calls stay here until they are done." />
        )}
      </section>

      <section aria-labelledby="decided" className="space-y-3">
        <h2 id="decided" className="text-h3">
          Decided <span className="font-normal tabular-nums text-muted-foreground">({decided.length})</span>
        </h2>
        {decided.length ? (
          <BookingList bookings={decided} canWrite={false} kind="decided" />
        ) : (
          <EmptyState row icon={<CalendarCheck className="size-4" />} title="Nothing decided yet" description="Rejected and completed calls are recorded here." />
        )}
      </section>
    </div>
  );
}

function BookingList({ bookings, canWrite, kind }: { bookings: Booking[]; canWrite: boolean; kind: "pending" | "accepted" | "decided" }) {
  return (
    <ul className="divide-y-2 divide-foreground/10 overflow-hidden rounded-2xl border-2 border-foreground bg-card">
      {bookings.map((b) => (
        <li key={b.id} className="flex flex-col gap-3 px-4 py-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <Link href={`/admin/students/${b.userId}`} className="font-bold break-words hover:underline">
                {b.name}
              </Link>
              <p className="text-caption break-words text-muted-foreground">
                {b.email}
                {b.phone ? ` · ${b.phone}` : ""}
                {b.cohortName ? ` · ${b.cohortName}` : ""}
              </p>
              <p className="mt-1 font-semibold">
                {formatDate(b.date)} at {formatTime(b.time)}
              </p>
            </div>
            <span className={cn("rounded-full border-2 px-2 py-0.5 text-caption font-bold", STATUS_TONE[b.status])}>{STATUS_LABEL[b.status]}</span>
          </div>
          {b.note ? <p className="rounded-xl bg-background p-3 text-sm whitespace-pre-wrap break-words">{b.note}</p> : null}
          <div className="flex flex-wrap items-center gap-2">
            {b.phone ? (
              <a href={`tel:${digits(b.phone)}`} className="inline-flex h-9 items-center rounded-md border-2 border-foreground px-3 text-sm font-bold">
                Call
              </a>
            ) : null}
            <Link href={`/admin/emails?folder=compose&to=${encodeURIComponent(b.email)}`} className="inline-flex h-9 items-center rounded-md border-2 border-foreground px-3 text-sm font-bold">
              Email
            </Link>
            {canWrite && (kind === "pending" || kind === "accepted") ? <DecideButtons id={b.id} kind={kind} /> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

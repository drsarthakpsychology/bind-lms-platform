/** Shared booking shapes, safe to import from both server and client components. */

export type BookingStatus = "pending" | "accepted" | "rejected" | "completed";

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pending",
  accepted: "Scheduled",
  rejected: "Rejected",
  completed: "Completed",
};

export type Booking = {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  cohortName: string | null;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM"
  note: string | null;
  status: BookingStatus;
  createdAt: string;
};

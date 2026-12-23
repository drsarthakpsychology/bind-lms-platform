import { redirect } from "next/navigation";

/** The Inbox is part of Doubts now (what waits opens first); email replies are in Messages. Old links land here. */
export default function AdminInboxPage() {
  redirect("/admin/doubts?view=open");
}

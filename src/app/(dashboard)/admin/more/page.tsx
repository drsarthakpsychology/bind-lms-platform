import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { EnquiryLine } from "@/components/admin/enquiry-count";
import { requireAdmin } from "@/lib/auth/guards";
import { AdminMoreScreen } from "./more-screen";

export const metadata: Metadata = { title: "More" };

/**
 * Admin More: every page that is not in one of the five tabs, as rows under
 * their headings, then display and account.
 */
export default async function AdminMorePage() {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  return <AdminMoreScreen email={me.email ?? null} viewOnly={me.role === "view_admin"} waiting={{ "/admin/people": <Suspense fallback={null}><EnquiryLine /></Suspense> }} />;
}

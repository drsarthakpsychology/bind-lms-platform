import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { listStudentCredentials } from "./actions";
import { CredentialsAdmin } from "./credentials-admin";

export const metadata: Metadata = { title: "Student Credentials" };

export default async function StudentCredentialsPage() {
  if (!(await requireAdmin())) redirect("/dashboard");
  const { rows, total, cohorts } = await listStudentCredentials({});

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-eyebrow text-link">People</p>
        <h1 className="text-h1">Student Credentials</h1>
        <p className="text-small text-muted-foreground">Every student&apos;s membership and achievements, in one register.</p>
      </header>
      <CredentialsAdmin initial={{ rows, total }} initialCohorts={cohorts} />
    </div>
  );
}

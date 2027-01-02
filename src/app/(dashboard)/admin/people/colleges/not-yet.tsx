import Link from "next/link";
import { Empty, link } from "../../_v2/kit";

/** Before the database step 2027_01_02_crm.sql. */
export function NotYet({ canWrite }: { canWrite: boolean }) {
  return (
    <Empty>
      Not switched on yet.{" "}
      {canWrite ? (
        <>
          Paste the step “Colleges, and where people come from” under <Link href="/admin/infra" className={link}>Usage and AI</Link>.
        </>
      ) : (
        "The Super Admin switches it on."
      )}
    </Empty>
  );
}

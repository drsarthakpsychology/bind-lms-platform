"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { Person } from "@/lib/crm/people";
import { EmailCompose, type Allowance } from "../../forms/email-compose";
import { emailPeople } from "../actions";
import { QuickActions } from "../pipeline-v2";

/** The head of a person's page: Call, and the rest behind the dots, as in the list. */
export function PersonQuick({ p, today, canWrite, paymentReady, allowance }: { p: Person; today: string; canWrite: boolean; paymentReady: boolean; allowance: Allowance }) {
  const router = useRouter();
  const [compose, setCompose] = React.useState(false);
  return (
    <>
      <QuickActions strong p={p} today={today} canWrite={canWrite} paymentReady={paymentReady} onEmail={() => setCompose(true)} onDeleted={() => router.replace("/admin/people")} />
      {compose ? (
        <EmailCompose
          open
          onOpenChange={(o) => {
            if (!o) {
              setCompose(false);
              router.refresh();
            }
          }}
          title={`Email ${p.name}`}
          recipients={[{ key: p.email, name: p.name, email: p.email }]}
          allowance={allowance}
          onSend={(subject, body, designed) => emailPeople({ emails: [p.email], subject, body, designed })}
        />
      ) : null}
    </>
  );
}

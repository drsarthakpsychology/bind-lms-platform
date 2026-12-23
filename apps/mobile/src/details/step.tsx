import { useQuery } from "@tanstack/react-query";
import { usePathname } from "expo-router";
import { MessageCircle, QrCode } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { Me, MyDetails } from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { pushOnce } from "@/api/prefetch";
import { queryClient } from "@/api/queries";
import { api, session } from "@/auth";
import { Button, Skeleton, T } from "@/ds";
import { KitForm } from "@/forms/kit-form";
import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { FirstSteps } from "@/screens/auth/first-steps";
import { Gate } from "@/screens/auth/gates";
import { photoWaits } from "@/screens/photo/step";
import { space, useTheme } from "@/theme";
import { DETAIL_FIELDS, DETAILS_HOW, DETAILS_WORDS, detailsOf, detailsStart } from "./form";

/** Are the first details still to be given? Like the photo step, never over a scan, an exam or work already open. */
export function useDetailsStep(active: boolean, me: Me | null): boolean {
  const path = usePathname();
  const ask = active && me?.detailsAsk === true;
  const [had, setHad] = React.useState(ask);
  const [askedOn, setAskedOn] = React.useState<string | null>(null);
  if (ask !== had) {
    setHad(ask);
    setAskedOn(ask ? path : null);
  }
  return ask && !photoWaits(path, askedOn);
}

/** The first details after joining: the website's form (same questions, same checks), over the app until sent. */
export function DetailsStep({ me }: { me: Me }) {
  const c = useTheme();
  const q = useQuery({ queryKey: ["setup", "details"], queryFn: () => api.get<MyDetails>("/me/details"), gcTime: 0 });
  return (
    <Gate
      testID="details-step"
      title={DETAILS_WORDS.title}
      lead={DETAILS_WORDS.lead}
      footer={
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: space[3] }}>
          <Button kind="text" label="Mark attendance" icon={<QrCode size={18} color={c.link} />} onPress={() => pushOnce("/clinic/scan")} testID="details-scan" />
          <Button kind="text" label="Get help" icon={<MessageCircle size={18} color={c.link} />} onPress={() => void openLink(BRAND.whatsapp)} testID="details-help" />
          <Button kind="text" label="Sign out" onPress={() => void session.signOut()} testID="details-sign-out" />
        </View>
      }
    >
      <View style={{ marginBottom: space[5] }}>
        <FirstSteps now={1} opd={me.scope !== "lectures_only"} />
      </View>
      {q.data ? (
        <KitForm
          fields={DETAIL_FIELDS}
          how={DETAILS_HOW}
          initial={detailsStart(q.data.values ?? {})}
          draftKey="details"
          sendLabel="Submit"
          review={false}
          confirm={DETAILS_WORDS.confirm}
          beforeSend={() => (
            <T v="small" tone="muted">
              {DETAILS_WORDS.private}
            </T>
          )}
          onSend={async (a) => {
            try {
              await api.post("/me/details", { ...detailsOf(a), confirmed: true });
            } catch (e) {
              const errors = e instanceof ApiFailure && e.details.errors && typeof e.details.errors === "object" ? (e.details.errors as Record<string, string>) : undefined;
              return { ok: false, error: messageOf(e), errors };
            }
            // Off at once; the server's own answer follows.
            session.store.set({ me: { ...me, detailsAsk: false } });
            void session.refreshMe().then(() => queryClient.invalidateQueries());
            return { ok: true };
          }}
          testID="details"
        />
      ) : q.isError ? (
        <View style={{ gap: space[4] }}>
          <T>{messageOf(q.error)}</T>
          <Button label="Try again" onPress={() => void q.refetch()} testID="details-again" />
        </View>
      ) : (
        <View style={{ gap: space[4] }}>
          <Skeleton h={56} r={12} />
          <Skeleton h={56} r={12} />
        </View>
      )}
    </Gate>
  );
}

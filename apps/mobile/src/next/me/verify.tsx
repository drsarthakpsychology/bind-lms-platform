import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useVerify } from "@/api/queries";
import { useSession } from "@/auth";
import { Button, Card, Field, KeyValue, Load, open, Screen, Stamp, T } from "@/next/kit";
import { dayMonth } from "./words";

const LINE: Record<string, string> = {
  valid: "VIBHA School of Psychology gave this.",
  provisional: "VIBHA School of Psychology gave this. The final one follows.",
  revoked: "VIBHA took this one back. It no longer counts.",
  expired: "It was real, and its time has ended.",
  not_issued: "This one has not been given yet.",
  unknown: "We have no certificate with this number. Look at the number again, or ask the person for the link.",
};
const TITLE: Record<string, string> = { valid: "It is real", provisional: "It is real", revoked: "It was taken back", expired: "It has ended", not_issued: "Not given yet", unknown: "We do not know this one" };

/** Is it real? The answer first, as a stamp, then the facts. Open to everybody. */
export function VerifyPage() {
  const { certificateId = "" } = useLocalSearchParams<{ certificateId: string }>();
  const q = useVerify(String(certificateId));
  const out = useSession((s) => s.phase === "visitor");
  const st = q.data?.status ?? "";
  const good = st === "valid" || st === "provisional";
  return (
    <Screen title={q.data ? (TITLE[st] ?? TITLE.unknown!) : "Is it real?"} back={out ? "/welcome" : true} onRefresh={() => q.refetch()} testID="verify">
      <Load q={q} skeleton="card" what="this certificate">
        {(v) => (
          <>
            <Card tone={good ? "good" : v.found ? "careful" : undefined} gap={18} testID="verify-answer">
              <View style={{ paddingVertical: 14 }}>
                <Stamp tone={good ? undefined : "problem"}>{good ? "Real" : v.found ? "Not valid" : "Not found"}</Stamp>
              </View>
              <T center>{LINE[v.status] ?? LINE.unknown}</T>
            </Card>
            {v.found ? (
              <Card>
                {v.recipientName ? <T v="h2">{v.recipientName}</T> : null}
                <KeyValue items={([["Kind", v.what], ["For", v.title], ["Given", dayMonth(v.issuedAt)], ["Ends", dayMonth(v.expiresAt)], ["Taken back", dayMonth(v.revokedAt)], ["Number", v.certificateId], ["Replaced by", v.replacedBy]] as [string, string | null][]).filter((x): x is [string, string] => !!x[1])} />
              </Card>
            ) : null}
            {v.paragraph ? <T v="read">{v.paragraph}</T> : null}
          </>
        )}
      </Load>
      <CheckAnother first={!certificateId} />
    </Screen>
  );
}

function CheckAnother({ first }: { first?: boolean }) {
  const [id, setId] = React.useState("");
  const [fault, setFault] = React.useState<string | null>(null);
  const go = () => {
    // A whole link may be pasted too.
    const clean = id.trim().replace(/[?#].*$/, "").split("/").filter(Boolean).pop() ?? "";
    if (clean.length < 4) return setFault("Write the number that stands on the certificate.");
    open(`/verify/${encodeURIComponent(clean)}`);
  };
  return (
    <Card gap={12}>
      <Field label={first ? "Number of the certificate" : "Check another one"} hint="VIBHA-C2-0123" value={id} onChange={(t) => (setId(t), setFault(null))} error={fault} onDone={go} doneWord="go" help={first ? "It stands at the bottom. You can also paste the link." : undefined} testID="verify-number" />
      <Button soft={!first} icon="search" onPress={go} testID="verify-go">
        Check it
      </Button>
    </Card>
  );
}

/** The same page without a number: type one. */
export function VerifyAskPage() {
  const out = useSession((s) => s.phase === "visitor");
  return (
    <Screen title="Is a certificate real?" back={out ? "/welcome" : true} testID="verify-ask">
      <CheckAnother first />
    </Screen>
  );
}

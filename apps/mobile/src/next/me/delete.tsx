import * as React from "react";

import { messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { todayIST } from "@/clinic/logic";
import { can, meCalls, meKeys, useDeletion, type DeletionState } from "@/next/api/me";
import { Button, Card, changed, Confirm, Facts, Field, open, Quiet, Row, say, Screen, T } from "@/next/kit";
import { Cap, whenWas } from "./words";

/** Asking for my account to be deleted: what goes, a person checks it, and how to take it back. */
export function DeletePage() {
  const q = useDeletion();
  const [why, setWhy] = React.useState("");
  const [sure, setSure] = React.useState(false);
  const asked = q.data?.askedOn;
  const send = async () => {
    try {
      const r = await meCalls.askDelete(why);
      queryClient.setQueryData<DeletionState>(meKeys.deletion, { askedOn: todayIST(Date.parse(r.at)), kept: null });
      changed("account.askDelete");
      return true;
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  const keep = async () => {
    try {
      await meCalls.keepAccount();
      queryClient.setQueryData<DeletionState>(meKeys.deletion, { askedOn: null, kept: null });
      changed("account.askDelete");
      say("Good. Your account stays");
      return true;
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  if (asked)
    return (
      <Screen title="You asked to delete it" back="/settings" onRefresh={() => q.refetch()} testID="delete-asked">
        <Card gap={14}>
          <T v="h3">{`${Cap(whenWas(asked))}, you asked us to delete your account.`}</T>
          <Facts items={[{ icon: "clock", text: "Kavya checks that it is really you, within 7 days" }, { icon: "check", text: "Until then everything works as before" }]} />
          {can.deletionBack ? (
            <Button icon="undo" done="It stays" needsNet onPress={keep} testID="delete-keep">
              Keep my account
            </Button>
          ) : (
            <Quiet icon="message" onPress={() => open("/help/message")} testID="delete-write">
              Write to Kavya to keep it
            </Quiet>
          )}
        </Card>
      </Screen>
    );
  return (
    <Screen title="Delete my account" back="/settings" testID="delete">
      {q.data?.kept ? (
        <Card tone="careful">
          <T v="h3">Your account was kept</T>
          <T>{q.data.kept}</T>
        </Card>
      ) : null}
      <Card gap={12}>
        <T v="h3">This goes, and does not come back</T>
        <Facts
          items={[
            { icon: "clinic", text: "Your cases, sessions and reflections" },
            { icon: "certificate", text: "Your certificates. Nobody can check them any more" },
            { icon: "pen", text: "Your journal and your notes" },
          ]}
        />
      </Card>
      <Row icon="download" title="Take a copy of my data first" sub="One file with everything" to="/requests?ask=data" />
      <Field label="Do you want to tell us why?" value={why} onChange={setWhy} lines={3} max={1000} testID="delete-why" />
      <Quiet icon="trash" tone="problem" needsNet onPress={() => setSure(true)} testID="delete-ask">
        Ask to delete my account
      </Quiet>
      <Quiet icon="message" onPress={() => open("/help/message")}>
        Talk to Kavya instead
      </Quiet>
      <Confirm open={sure} onClose={() => setSure(false)} title="Delete everything?" yes="Yes, ask for it" no="Keep it" tone="problem" onYes={send}>
        {`Kavya checks that it is you, then it is gone for good.${can.deletionBack ? " You can take it back until then." : ""}`}
      </Confirm>
    </Screen>
  );
}

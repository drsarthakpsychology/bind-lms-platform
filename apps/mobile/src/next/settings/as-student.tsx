import * as React from "react";
import { View } from "react-native";

import { useAdminRole } from "@/admin/role";
import { setTestMode, testModeCalls, useTestMode } from "@/admin/test-side";
import { messageOf } from "@/api/errors";
import { session } from "@/auth";
import { deleteTestAccount, has, resetTestLogin } from "@/next/api/settings";
import { BlueCard, Button, Card, Confirm, Group, Notice, Quiet, Row, say, Screen, Soch, T, useLook } from "@/next/kit";
import { lookAround, tryAsStudent } from "@/next/nav/side";
import { NeedsNet } from "./parts";

type Ask = "data" | "login" | "account";
const ASK: Record<Ask, { title: string; body: string; yes: string; done: string; run: () => Promise<unknown> }> = {
  data: { title: "Clear the test data?", body: "The test student starts from nothing. Real students are not touched.", yes: "Clear it", done: "The test student starts from nothing", run: () => testModeCalls.reset() },
  login: { title: "Reset the test login?", body: "The test student is signed out everywhere. The next time you press Try it, it opens again.", yes: "Reset it", done: "The test login is new", run: () => resetTestLogin() },
  account: { title: "Delete the test account?", body: "Everything the test student did goes for good. A new one is made when you try again.", yes: "Delete it", done: "The test account is gone", run: () => deleteTestAccount() },
};

/** One question, what does a student see, with two answers: look, or try. */
export function AsStudent() {
  const { canWrite } = useAdminRole();
  const { fit } = useLook();
  const on = useTestMode() === "admin";
  const [ask, setAsk] = React.useState<Ask | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  /** Switches test mode on and opens the student side, in one tap. If the second part fails, the first is taken back. */
  const go = async () => {
    setFault(null);
    try {
      if (!on) {
        await testModeCalls.set(true);
        await session.refreshMe();
      }
      await tryAsStudent("/admin/as-student");
      if (!session.isTestStudent()) throw new Error("not opened");
      return true;
    } catch {
      if (!on) {
        await testModeCalls.set(false).catch(() => undefined);
        await session.refreshMe();
      }
      setFault(on ? "The test student did not open. Try again." : "The test student did not open. Test mode is off again.");
      return false;
    }
  };
  const now = ask ? ASK[ask] : null;
  return (
    <Screen title="See it as a student" back="/admin/more" testID="page-as-student">
      <NeedsNet />
      {on ? (
        <Notice tone="careful" icon="me" word="Turn off" onPress={() => void setTestMode(false)} testID="test-off">
          Test mode is on. Messages reach only the test student
        </Notice>
      ) : null}
      {canWrite ? (
        <BlueCard title="Try it" testID="try-it">
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center", marginTop: -10 }}>
            <View style={{ flex: 1, gap: 6 }}>
              <T v="lead">Send, mark and scan as a hidden test student. Nobody real sees it.</T>
              <T v="small">A line on top brings you back.</T>
            </View>
            {fit === "tight" ? null : <Soch pose="hello" width={104} />}
          </View>
          <Button icon="play" needsNet onPress={go} done="Open" testID="try-it-go">
            Try it
          </Button>
        </BlueCard>
      ) : null}
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
      <Card gap={4}>
        <T v="h2">Look around</T>
        <T tone="soft">See what students see. Nothing can be sent.</T>
        <Quiet icon="eye" onPress={lookAround} testID="look-around">
          Look around
        </Quiet>
      </Card>
      {canWrite ? (
        <Group title="The test student">
          <Card pad={false} gap={0}>
            <Row flat icon="refresh" title="Clear the test data" sub="Starts from nothing" onPress={() => setAsk("data")} testID="test-clear" />
            {has.testAccount ? <Row flat icon="key" title="Reset the test login" sub="When it does not open" onPress={() => setAsk("login")} testID="test-login" /> : null}
            {has.testAccount ? <Row flat icon="trash" tone="problem" title="Delete the test account" onPress={() => setAsk("account")} testID="test-delete" /> : null}
          </Card>
        </Group>
      ) : (
        <T tone="soft">Only a full admin can try things as the test student.</T>
      )}
      <Confirm
        open={!!ask}
        onClose={() => setAsk(null)}
        title={now?.title ?? ""}
        yes={now?.yes ?? "Yes"}
        tone="problem"
        onYes={async () => {
          try {
            await now?.run();
            say(now?.done ?? "Done");
            return true;
          } catch (e) {
            say(messageOf(e));
            return false;
          }
        }}
      >
        {now?.body ?? ""}
      </Confirm>
    </Screen>
  );
}

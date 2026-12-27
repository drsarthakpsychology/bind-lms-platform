import * as React from "react";
import { View } from "react-native";

import { messageOf } from "@/api/errors";
import { keys, queryClient, useMe, useSettings } from "@/api/queries";
import type { Settings } from "@/api/contract";
import { teamPageCalls, teamPageKey, useTeamPage } from "@/clinic/team-page";
import { can, meCalls, useCharacter } from "@/next/api/me";
import { Button, Card, changed, Field, Group, KeyValue, open, Panel, PhotoPicker, Quiet, Row, say, Screen, T, Toggle } from "@/next/kit";
import { Character } from "./character";
import { CHARACTERS } from "./character-art";
import { savePhoto, useMyPhoto } from "./my-photo";

/** What is wrong with a typed number, or null when it can be sent. */
export function numberFault(v: string): string | null {
  const n = v.replace(/\D/g, "").length;
  if (!n) return "Write your WhatsApp number.";
  if (n < 10) return "Write the whole number. Outside India, begin with the country code.";
  if (n > 15) return "That number is too long.";
  return null;
}

/** My details: my face, my number and who sees it, and what only Kavya can change. */
export function DetailsPage() {
  const me = useMe().data;
  const s = useSettings();
  const team = useTeamPage().data;
  const photo = useMyPhoto(me?.id);
  const character = useCharacter().data;
  const [edit, setEdit] = React.useState(false);
  const a = s.data?.account;
  const number = a?.mobileNumber ?? me?.mobileNumber ?? null;
  const student = !me?.access?.lecturesOnly;
  const share = async (on: boolean) => {
    const before = queryClient.getQueryData<typeof team>(teamPageKey);
    if (before) queryClient.setQueryData(teamPageKey, { ...before, share: on });
    try {
      queryClient.setQueryData(teamPageKey, await teamPageCalls.share(on));
      changed("phone.share");
    } catch (e) {
      queryClient.setQueryData(teamPageKey, before);
      say(messageOf(e));
    }
  };
  return (
    <Screen title="My details" back={student ? "/me" : "/lo/me"} onRefresh={() => s.refetch()} testID="details">
      {me ? (
        <PhotoPicker
          label="My photo"
          why="Kavya and your team know you by it. Just your face, with light on it."
          value={photo}
          onPick={async (p) => {
            await savePhoto(me.id, p);
            changed("student.edit");
            say("Your new photo is in");
          }}
          testID="my-photo"
        />
      ) : null}
      {can.character && student ? (
        <Row lead={character ? <Character animal={character.animal} ground={character.ground} size={52} /> : undefined} icon="star" title={character ? `My character: ${CHARACTERS.find((c) => c.id === character.animal)?.name ?? ""}` : "Choose my character"} sub="On the leaderboard, with your first name" to="/character" testID="details-character" />
      ) : null}
      <Group title="My number">
        <Row icon="phone" title={number ?? "No number yet"} sub="WhatsApp" end={<Quiet onPress={() => setEdit(true)} testID="number-edit">Change</Quiet>} testID="details-number" />
        {student && team?.updatesReady && team.cohortId ? <Row icon="people" title="My team can see it" sub={team.share && !team.hasNumber ? "We have no number of you yet" : "Your partner too, so you can find each other"} end={<Toggle on={!!team.share} onChange={(on) => void share(on)} label="My team can see my number" testID="number-share" />} /> : null}
      </Group>
      <Group title="From VIBHA">
        <Card>
          <KeyValue items={([["Name", a?.name ?? me?.name], ["Email", a?.email ?? me?.email], ["Roll number", a?.rollNumber ?? me?.rollNumber], ["Batch", (me?.cohorts ?? []).map((c) => c.name).join(", ")]] as [string, string | null | undefined][]).filter((x): x is [string, string] => !!x[1])} />
        </Card>
        <Quiet icon="message" onPress={() => open("/help/message")}>
          Something is wrong here
        </Quiet>
      </Group>
      <Panel open={edit} onClose={() => setEdit(false)} title="My WhatsApp number">
        {edit ? <NumberForm number={number} done={() => setEdit(false)} /> : null}
      </Panel>
    </Screen>
  );
}

function NumberForm({ number, done }: { number: string | null; done: () => void }) {
  const [v, setV] = React.useState(number ?? "");
  const [fault, setFault] = React.useState<string | null>(null);
  const save = async () => {
    const f = numberFault(v);
    if (f) {
      setFault(f);
      return false;
    }
    try {
      const me = await meCalls.number(v.trim());
      queryClient.setQueryData<Settings>(keys.settings, (x) => (x ? { ...x, account: { ...x.account, mobileNumber: me.mobileNumber } } : x));
      changed("student.edit");
      setTimeout(done, 600);
      return true;
    } catch (e) {
      setFault(messageOf(e));
      return false;
    }
  };
  return (
    <View style={{ gap: 14 }}>
      <Field label="WhatsApp number" type="phone" value={v} onChange={(t) => (setV(t), setFault(null))} error={fault} auto help="For changes to your OPD, and to help you sign in." testID="number" />
      <Button onPress={save} needsNet done="Saved" off={v.trim() === (number ?? "") ? "This is your number now" : false} testID="number-save">
        Save
      </Button>
      <T v="small">Your team sees it only when you say so.</T>
    </View>
  );
}

import * as React from "react";

import type { Me } from "@/api/contract";
import { Button, Field, Link, Quiet, Stack, T } from "@/next/kit";
import { continueWithNumber, messageKey, NUMBER_WORDS as W, teamSees, tellKavya } from "@/number/own";
import { Aside } from "./aside";
import { FormPage } from "./moment";

/** The page about the number: over the app until Continue. A session that is running, help and the way out always work. */
export function NumberStep({ me }: { me: Me }) {
  const [value, setValue] = React.useState(me.mobileNumber ?? "");
  const [fault, setFault] = React.useState<string | null>(null);
  const team = teamSees(me);
  return (
    <FormPage testID="number-step" title={W.title[me.numberAsk?.why ?? "told"]} lead={team ? W.team : W.noTeam} foot={<Aside />}>
      <Field label={W.label} type="phone" value={value} onChange={(t) => (setValue(t), setFault(null))} error={fault} help={W.help} testID="own-number" />
      <Button
        needsNet
        off={value.trim() ? false : "Write your number first"}
        onPress={async () => {
          const e = await continueWithNumber(value, team);
          setFault(e);
          return !e;
        }}
        testID="number-continue"
      >
        Continue
      </Button>
      {team ? <Tell number={value} /> : null}
    </FormPage>
  );
}

function Tell({ number }: { number: string }) {
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [fault, setFault] = React.useState<string | null>(null);
  const [key] = React.useState(messageKey);
  if (!open)
    return (
      <Stack gap={4}>
        <T v="small">{W.ask}</T>
        <Link onPress={() => setOpen(true)} testID="number-tell">
          {W.tell}
        </Link>
      </Stack>
    );
  return (
    <Stack gap={8}>
      <Field label={W.why} value={text} onChange={setText} lines={3} max={2000} error={fault} help={W.who} testID="number-reason" />
      <Quiet
        icon="send"
        needsNet
        onPress={async () => {
          if (!text.trim()) return setFault("Write a line first.");
          setFault(await tellKavya(number, text, key));
        }}
        testID="number-send"
      >
        {W.send}
      </Quiet>
    </Stack>
  );
}

import * as React from "react";
import { Share, View } from "react-native";

import { haptic } from "@/lib/haptics";
import { normaliseCode } from "@/practise/games/poll";
import type { TeamListItem } from "@/practise/types";
import { Avatar, Button, Card, Field, font, Group, Notice, Panel, Quiet, Row, Stack, T, useLook, useRoom } from "./kit";

/** The code of a team, large, and one button to send it. */
export function TeamCard({ code, name, message, members, most }: { code: string; name: string; message: string; members: { name: string; me: boolean; word?: string }[]; most: number }) {
  const l = useLook();
  const room = useRoom();
  const size = Math.min(l.grow(20, 1.2), (room * 1.3) / Math.max(5, code.length));
  return (
    <Card testID="team" gap={12}>
      <T v="lead">{name}</T>
      <T accessibilityLabel={`Team code ${code.split("").join(" ")}`} style={{ fontFamily: font.number, fontSize: size, lineHeight: size * 1.15, letterSpacing: size * 0.08, color: l.c.word }}>
        {code}
      </T>
      <Quiet icon="share" onPress={() => void Share.share({ message: `${message} Code: ${code}` }).catch(() => undefined)} testID="team-share">
        Send the code to a friend
      </Quiet>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {members.map((m, i) => (
          <View key={`${m.name}-${i}`} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Avatar name={m.name} size={32} />
            <View>
              <T v="bold">{m.me ? "You" : m.name}</T>
              {m.word ? <T v="small">{m.word}</T> : null}
            </View>
          </View>
        ))}
        {members.length < most ? <T tone="soft" style={{ alignSelf: "center" }}>{`Room for ${most - members.length} more`}</T> : null}
      </View>
    </Card>
  );
}

/** Under the choice of a patient: play it with others. */
export function Teams({ on, teams, most, onCreate, onJoin, onOpen, line, error }: { on: boolean; teams: TeamListItem[]; most: number; onCreate: () => Promise<unknown>; onJoin: (code: string) => Promise<string | null>; onOpen: (id: string) => void; line: (t: TeamListItem) => string; error: string | null }) {
  const [joining, setJoining] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [fault, setFault] = React.useState<string | null>(null);
  if (!on) return null;
  const join = async () => {
    const k = normaliseCode(code);
    if (k.length < 4) {
      setFault("Type the code your friend sent you.");
      haptic.warn();
      return false;
    }
    const problem = await onJoin(k).catch(() => "This did not work. Try again.");
    setFault(problem);
    if (problem) {
      haptic.warn();
      return false;
    }
    setJoining(false);
  };
  return (
    <Group title="With others">
      {error ? <Notice tone="careful">{error}</Notice> : null}
      <Row icon="people" title="Start a team" sub={`Up to ${most} of you, each on their own phone`} onPress={() => void onCreate()} testID="team-create" />
      <Row icon="key" title="I have a code" sub="Join the team of a friend" onPress={() => setJoining(true)} testID="team-join" />
      {teams.map((t) => (
        <Row key={t.id} icon="play" title={t.name} sub={line(t)} onPress={() => onOpen(t.id)} testID={`team-${t.id}`} />
      ))}
      <Panel open={joining} onClose={() => setJoining(false)} title="Join a team" foot={<Button onPress={join} testID="join">Join</Button>}>
        <Stack>
          <Field label="The code" value={code} onChange={(v) => (setCode(normaliseCode(v)), setFault(null))} hint="K7RQ2" error={fault} max={8} onDone={() => void join()} doneWord="go" auto testID="team-code" />
        </Stack>
      </Panel>
    </Group>
  );
}

import * as React from "react";
import { View } from "react-native";

import { CRISIS } from "@/calm/data";
import { useSession } from "@/auth";
import { openLink } from "@/lib/open";
import { BlueCard, Button, Group, open, Row, Screen, Stack, T, useLook, type IconName } from "@/next/kit";
import { INSTRUMENTS } from "@/selfcheck/tests";
import { Flower } from "./calm";
import { keptChecks, loadChecks } from "./kept-checks";
import { many, whenWas } from "./words";

/** One line to a person, on every page of Care. */
export function Talk({ urgent }: { urgent?: boolean }) {
  return <Row icon="phone" tone={urgent ? "problem" : undefined} title={urgent ? "Please talk to somebody today" : "Talk to somebody now"} sub={`Call ${CRISIS.name}, ${CRISIS.number}. Free, day and night. In danger, call ${CRISIS.emergency}.`} onPress={() => void openLink(CRISIS.href)} testID="talk" />;
}

export const CALM_ROWS: { id: string; icon: IconName; title: string; sub: string }[] = [
  { id: "grounding", icon: "eye", title: "Five things around you", sub: "When your thoughts run in circles. 3 minutes" },
  { id: "muscles", icon: "me", title: "Let go of your muscles", sub: "When your body is tight. 4 minutes" },
  { id: "worry", icon: "list", title: "Sort a worry", sub: "Can you do something, or not? 2 minutes" },
];
const CHECK_ICON: Record<string, IconName> = { "phq-9": "heart", "gad-7": "fire", "who-5": "sun", "self-esteem": "star", asrs: "eye", "big-five": "brain" };

/** The tools and the checks, for students (/care) and for visitors (/free). */
export function CareParts({ base }: { base: "" | "/free" }) {
  const { fit } = useLook();
  const mine = useSession((s) => (s.phase === "ready" ? (s.me?.id ?? null) : null));
  const kept = keptChecks.use((s) => s.list);
  React.useEffect(() => {
    if (mine) void loadChecks(mine);
  }, [mine]);
  const check = base ? "/free/check" : "/selfcheck";
  return (
    <Stack gap={14}>
      <BlueCard kind="Breathe" icon="heart" lead="One minute, slowly in and out" to={`${base}/calm/breathing`} testID="care-breathe">
        {fit === "tight" ? null : (
          <View style={{ alignItems: "center", paddingVertical: 4 }}>
            <Flower size={132} open={0.75} secs={1.6} />
          </View>
        )}
        <Button icon="play" onPress={() => open(`${base}/calm/breathing`)}>
          Start
        </Button>
      </BlueCard>
      <Group title="More that helps">
        {CALM_ROWS.map((x) => (
          <Row key={x.id} icon={x.icon} title={x.title} sub={x.sub} to={`${base}/calm/${x.id}`} testID={`care-${x.id}`} />
        ))}
      </Group>
      <Group title="How are you?">
        {INSTRUMENTS.map((x) => {
          const last = kept.find((k) => k.id === x.id);
          return <Row key={x.id} icon={CHECK_ICON[x.id] ?? "check"} title={x.short} sub={last ? `${last.label}, ${whenWas(last.at)}` : many(x.minutes, "minute")} to={`${check}/${x.id}`} testID={`check-${x.id}`} />;
        })}
        <T v="small">Your answers never leave this phone. A check is a first look, only a clinician can tell you more.</T>
      </Group>
      <Talk />
    </Stack>
  );
}

export function CarePage() {
  return (
    <Screen title="Take a moment" back="/me" testID="care">
      <CareParts base="" />
    </Screen>
  );
}

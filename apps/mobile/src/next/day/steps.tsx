import * as React from "react";
import { Image, View } from "react-native";

import { useOpdInfo } from "@/next/api/day";
import { Block, Card, Empty, Load, Screen, Skeleton, Stack, T, useLook } from "@/next/kit";
import { opdOf } from "./logic";
import { useDay } from "./use-day";

/** From the gate to the room, with photos of the building. Nothing is shown until Kavya has added them. */
export function RoomSteps() {
  const d = useDay();
  const t = opdOf(d.list);
  const q = useOpdInfo(t?.date ?? "");
  const l = useLook();
  return (
    <Screen title="Steps to the room" back="/clinic/opd" under={t?.place ?? undefined} onRefresh={q.refetch} testID="room-steps">
      <Load
        q={q}
        what="the steps"
        skeleton={<Skeleton kind="card" n={3} />}
        isEmpty={(x) => !x.ready || !x.steps.length}
        empty={
          <Empty title="The photos come later" button="Try again" onPress={() => void q.refetch()}>
            Kavya adds the way from the gate to the room. Until then, ask at the desk.
          </Empty>
        }
      >
        {(x) => (
          <Stack>
            {x.steps.map((s, i) => (
              <Card key={s.id} pad={false} testID={`step-${i + 1}`}>
                {s.photo ? <Photo url={s.photo.url} words={s.text} back={l.c.rest} onOld={() => void q.refetch()} /> : null}
                <View style={{ flexDirection: "row", gap: 12, padding: 14, alignItems: "center" }}>
                  <Block tone="full" size={40}>
                    {i + 1}
                  </Block>
                  <T v="lead" flex>
                    {s.text}
                  </T>
                </View>
              </Card>
            ))}
          </Stack>
        )}
      </Load>
    </Screen>
  );
}
/** A photo's address lives for an hour: when it is too old, the page asks once for new ones. */
function Photo({ url, words, back, onOld }: { url: string; words: string; back: string; onOld: () => void }) {
  const [bad, setBad] = React.useState<string | null>(null);
  if (bad === url) return null;
  return (
    <Image
      source={{ uri: url }}
      accessibilityLabel={`Photo: ${words}`}
      resizeMode="cover"
      onError={() => {
        if (!bad) onOld();
        setBad(url);
      }}
      style={{ width: "100%", aspectRatio: 1.6, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: back }}
    />
  );
}

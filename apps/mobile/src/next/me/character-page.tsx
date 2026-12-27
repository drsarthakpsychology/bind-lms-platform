import * as React from "react";
import { View } from "react-native";

import { queryClient, useMe } from "@/api/queries";
import { haptic } from "@/lib/haptics";
import { FIRST_CHARACTER, meCalls, meKeys, useCharacter, type Character as Pick } from "@/next/api/me";
import { Button, Card, goBack, Group, Load, Pop, Press, say, Screen, T, useLook, useRoom } from "@/next/kit";
import { messageOf } from "@/api/errors";
import { Character } from "./character";
import { CHARACTERS, GROUNDS } from "./character-art";
import { firstName } from "./words";

/** Who are you on the board? One of 24 animals, on a paper of your colour. */
export function CharacterPage() {
  const q = useCharacter();
  return (
    <Screen title="My character" back="/details" testID="character">
      <Load q={q} skeleton="card" what="your character">
        {(c) => <Choose now={c} />}
      </Load>
    </Screen>
  );
}
function Choose({ now }: { now: Pick | null }) {
  const l = useLook();
  const room = useRoom();
  const me = useMe().data;
  const [c, setC] = React.useState<Pick>(now ?? FIRST_CHARACTER);
  const cols = l.tablet ? 8 : l.fit === "wide" ? 4 : 3;
  const size = Math.floor((room - (cols - 1) * 8) / cols);
  const swatch = Math.max(44, Math.floor((room - 32 - 3 * 8) / 4));
  const same = now?.animal === c.animal && now.ground === c.ground;
  const save = async () => {
    try {
      await meCalls.character(c);
    } catch (e) {
      say(messageOf(e));
      return false;
    }
    queryClient.setQueryData(meKeys.character, c);
    setTimeout(() => goBack("/details"), 650);
    return true;
  };
  return (
    <>
      <Card gap={12}>
        <View style={{ flexDirection: l.fit === "tight" ? "column" : "row", alignItems: l.fit === "tight" ? "flex-start" : "center", gap: 16 }}>
          <Pop on={`${c.animal}${c.ground}`} kind="grow">
            <Character animal={c.animal} ground={c.ground} size={116} />
          </Pop>
          <View style={{ flexShrink: 1, gap: 2 }}>
            <T v="h2">{firstName(me?.name) || "You"}</T>
            <T tone="soft">{CHARACTERS.find((x) => x.id === c.animal)?.name}</T>
          </View>
        </View>
        <Button onPress={save} done="That is you" off={same ? "This is you now" : false} needsNet testID="character-save">
          That is me
        </Button>
      </Card>
      <Group title="Colour">
        <View accessibilityRole="radiogroup" accessibilityLabel="Colour" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {GROUNDS.map((g) => (
            <Press key={g.id} role="radio" label={g.name} state={{ checked: c.ground === g.id }} onPress={() => (haptic.select(), setC({ ...c, ground: g.id }))} testID={`ground-${g.id}`} style={{ width: Math.min(swatch, 76), height: 48, borderRadius: 8, backgroundColor: g.colour, borderWidth: c.ground === g.id ? 4 : 0, borderColor: l.c.ink }}>
              {null}
            </Press>
          ))}
        </View>
      </Group>
      <Group title="Animal">
        <View accessibilityRole="radiogroup" accessibilityLabel="Animal" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {CHARACTERS.map((x) => {
            const on = c.animal === x.id;
            return (
              <Press key={x.id} role="radio" label={x.name} state={{ checked: on }} onPress={() => (haptic.select(), setC({ ...c, animal: x.id }))} testID={`animal-${x.id}`} style={{ width: size, minWidth: 0, borderRadius: 10, padding: 3, backgroundColor: on ? l.c.word : "transparent" }}>
                <Character animal={x.id} ground={on ? c.ground : l.dark ? "ink" : "sky"} size={size - 6} />
              </Press>
            );
          })}
        </View>
      </Group>
    </>
  );
}

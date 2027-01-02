import * as React from "react";
import { View } from "react-native";

import { Row } from "./card";
import { Options, Panel } from "./panel";
import { Round } from "./page";

/** What is rarely needed stands under one row: pressed, it opens in its place. The important things stand above it. */
export function Under({ title = "More", sub, children, testID = "under", gap = 8 }: { title?: string; /** What is inside, in a few words. */ sub?: string; children?: React.ReactNode; testID?: string; gap?: number }) {
  const [open, setOpen] = React.useState(false);
  if (!React.Children.toArray(children).length) return null;
  return (
    <View style={{ gap }}>
      <Row icon={open ? "up" : "down"} title={title} sub={open ? undefined : sub} onPress={() => setOpen(!open)} label={`${title}${sub ? `, ${sub}` : ""}. ${open ? "Open" : "Closed"}`} testID={testID} />
      {open ? children : null}
    </View>
  );
}

type Item = React.ComponentProps<typeof Options>["items"][number] & { onPress: () => void };
/** The three dots in the title row with their panel: everything rarer than the one main button. Nothing to offer, no dots. */
export function Dots({ items, title = "More", testID = "dots" }: { items: (Item | null | false | undefined)[]; title?: string; testID?: string }) {
  const [open, setOpen] = React.useState(false);
  const list = items.filter((x): x is Item => !!x);
  if (!list.length) return null;
  return (
    <>
      <Round icon="more" label="More" onPress={() => setOpen(true)} testID={testID} />
      <Panel open={open} onClose={() => setOpen(false)} title={title}>
        <Options items={list.map((x) => ({ ...x, onPress: () => (setOpen(false), x.onPress()) }))} />
      </Panel>
    </>
  );
}

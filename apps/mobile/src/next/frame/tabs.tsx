import { Tabs } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { InTabs, openTab, TabBar, useLook, type IconName } from "@/next/kit";
import { useCovered } from "@/next/kit/host";
import { isPiled } from "@/next/nav/open";

export type TabDef = { name: string; title: string; icon: IconName; count?: number };

/**
 * The five first pages with the floating bar. The page changes at once, each keeps its place, the mark slides.
 * Back goes to the tab he came from, not always to Today. A tab page can also lie above another page ("the students of
 * this batch"): there a press on the bar puts everything above the first pages away (openTab), so nothing piles up.
 */
export function TabsFrame({ tabs, admin }: { tabs: TabDef[]; admin?: boolean }) {
  const { c } = useLook();
  const covered = useCovered();
  return (
    <InTabs.Provider value>
      <View style={{ flex: 1 }} accessibilityElementsHidden={covered} importantForAccessibility={covered ? "no-hide-descendants" : "auto"}>
        <Tabs
          backBehavior="history"
          screenOptions={{ headerShown: false, animation: "none", lazy: true, sceneStyle: { backgroundColor: c.page } }}
          tabBar={({ state, emitter, navigateToTab }) => {
            const on = state.routes[state.index]?.name ?? "";
            return (
              <TabBar
                admin={admin}
                items={tabs}
                on={on}
                onChange={(name) => {
                  const r = state.routes.find((x) => x.name === name);
                  if (!r) return;
                  const e = emitter.emit({ type: "tabPress", target: r.key, canPreventDefault: true });
                  if (e.defaultPrevented) return;
                  if (isPiled()) openTab(`/${name}`);
                  else if (name !== on) navigateToTab(r.key);
                }}
              />
            );
          }}
        >
          {tabs.map((t) => (
            <Tabs.Screen key={t.name} name={t.name} options={{ title: t.title }} />
          ))}
        </Tabs>
      </View>
    </InTabs.Provider>
  );
}

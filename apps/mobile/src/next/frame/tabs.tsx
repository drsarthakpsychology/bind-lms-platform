import { Tabs } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { InTabs, TabBar, useLook, type IconName } from "@/next/kit";
import { useCovered } from "@/next/kit/host";

export type TabDef = { name: string; title: string; icon: IconName; count?: number };

/** The five first pages with the floating bar. The page changes at once, each keeps its place, the mark slides. */
export function TabsFrame({ tabs, admin }: { tabs: TabDef[]; admin?: boolean }) {
  const { c } = useLook();
  const covered = useCovered();
  return (
    <InTabs.Provider value>
      <View style={{ flex: 1 }} accessibilityElementsHidden={covered} importantForAccessibility={covered ? "no-hide-descendants" : "auto"}>
        <Tabs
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
                  if (name !== on && !e.defaultPrevented) navigateToTab(r.key);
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

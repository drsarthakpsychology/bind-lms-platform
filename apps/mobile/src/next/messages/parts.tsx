import * as React from "react";
import { View } from "react-native";

import { useAdminRole } from "@/admin/role";
import { Beside, Field, Icon, Notice, Quiet, T, type IconName, type Tone } from "@/next/kit";
import type { TalkKind } from "./talks";

export const KIND_ICON: Record<TalkKind, IconName> = { concern: "lock", doubt: "help", report: "warn", email: "mail", team: "people", call: "phone" };

/** A small drawing with a few words: "Doubt, waits 2 days". */
export function Small({ icon, tone = "soft", children }: { icon: IconName; tone?: Tone; children: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Icon name={icon} size="small" tone={tone} />
      <T v="small" tone={tone} style={{ flexShrink: 1 }}>
        {children}
      </T>
    </View>
  );
}

export function useCanSend(): boolean {
  return useAdminRole().canWrite;
}
export const ViewOnly = () => <Notice icon="lock">Only a Super Admin can send.</Notice>;

/** `count(3, "student")`: "3 students". */
export const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;

/** Where the person is: their page. */
export const studentPage = (id: string) => `/admin/student/${encodeURIComponent(id)}`;

/** Ready words he can tap instead of typing. */
export function ReadyWords({ items, onPick, label }: { items: string[]; onPick: (t: string) => void; label: string }) {
  if (!items.length) return null;
  return (
    <View style={{ gap: 6 }} accessibilityLabel={label}>
      {items.map((t) => (
        <Quiet key={t} onPress={() => onPick(t)}>
          {t}
        </Quiet>
      ))}
    </View>
  );
}

/** A reason in ready words or his own, for a panel. */
export function Reason({ items, value, onChange, label, testID }: { items: readonly string[]; value: string; onChange: (t: string) => void; label: string; testID?: string }) {
  return (
    <>
      <Beside min={14}>
        {items.map((t) => (
          <Quiet key={t} icon={value === t ? "check" : undefined} onPress={() => onChange(value === t ? "" : t)}>
            {t}
          </Quiet>
        ))}
      </Beside>
      <Field label={label} value={value} onChange={onChange} lines={2} max={300} testID={testID} />
    </>
  );
}

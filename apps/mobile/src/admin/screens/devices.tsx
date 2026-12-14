import { useQueryClient } from "@tanstack/react-query";
import { Globe, Smartphone } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { messageOf } from "@/api/errors";
import { Button, Row, RowsSkeleton, T } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { space, useTheme } from "@/theme";
import type { MyDeviceLine } from "../contract";
import { announce, ConfirmSheet, Loaded, Quiet, Status } from "../kit";
import { opsCalls, useMyDevices } from "../ops";
import { Group, Panel, Screen } from "../ui";

/** The line under the list, from what the server could read. Pure, so it is tested. */
export function devicesFootnote(d: { browsersReady: boolean; phonesReady: boolean }): string {
  if (!d.browsersReady && !d.phonesReady) return "The device list is not ready yet. Signing out others still works.";
  if (!d.browsersReady) return "Browsers show here once the device list is ready.";
  return "Up to 5 browsers and 5 phones. A new one signs out the oldest.";
}

/**
 * Devices signed in: the admin's own browsers and phones, with when each was
 * last used (the website's Settings section, same rules). This phone stays;
 * any other can be signed out, one at a time or all at once. Every sign-out
 * asks first. Signing in again with the password brings a device back.
 */
export function AdminDevicesScreen() {
  const c = useTheme();
  const q = useMyDevices();
  const qc = useQueryClient();
  const [ask, setAsk] = React.useState<MyDeviceLine | "all" | null>(null);
  const [busy, setBusy] = React.useState(false);
  const busyRef = React.useRef(false);

  const go = async () => {
    const what = ask;
    if (!what || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      if (what === "all") await opsCalls.signOutOthers();
      else await opsCalls.signOutDevice({ kind: what.kind, id: what.id });
      haptic.success();
      const line = what === "all" ? "Other devices signed out" : `${what.name} signed out`;
      toast.show(line);
      announce(line);
      setAsk(null);
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      busyRef.current = false;
      setBusy(false);
      void qc.invalidateQueries({ queryKey: ["admin", "my-devices12"] });
    }
  };

  return (
    <Screen title="Devices signed in" testID="admin-devices" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Loaded q={q} soon what="your devices" skeleton={<RowsSkeleton rows={3} />}>
        {(d) => {
          const others = d.lines.filter((l) => !l.current);
          return (
            <View style={{ gap: space[5] }}>
              <Group title="Your devices" count={d.lines.length || undefined}>
                <Panel rows>
                  {d.lines.map((l) => {
                    const Icon = l.kind === "phone" ? Smartphone : Globe;
                    return (
                      <Row
                        key={`${l.kind}:${l.id}`}
                        testID={`device-${l.id}`}
                        icon={<Icon size={20} color={c.ink} />}
                        title={l.name}
                        meta={l.detail}
                        chevron={false}
                        trailing={l.current ? <Status tone="ok">You are here</Status> : undefined}
                        onPress={l.current ? undefined : () => setAsk(l)}
                        accessibilityLabel={l.current ? `${l.name}, this phone` : `${l.name}, ${l.detail}. Tap to sign it out.`}
                      />
                    );
                  })}
                </Panel>
              </Group>
              {others.length ? (
                <Button kind="quiet" label="Sign out other devices" busy={busy && ask === "all"} disabled={busy} onPress={() => setAsk("all")} testID="devices-sign-out-others" />
              ) : (
                <Quiet>Only this phone is signed in.</Quiet>
              )}
              <T v="caption" tone="muted" style={{ paddingHorizontal: space[1] }}>
                {devicesFootnote(d)}
              </T>
            </View>
          );
        }}
      </Loaded>
      <ConfirmSheet
        open={!!ask}
        onClose={() => (busy ? undefined : setAsk(null))}
        title={ask === "all" ? "Sign out other devices?" : `Sign out ${ask?.name ?? "this device"}?`}
        body={ask === "all" ? "Every browser and every other phone is signed out now. This phone stays signed in. Signing in again with your password brings a device back." : "It is signed out now. Signing in again with your password brings it back."}
        confirm={ask === "all" ? "Sign out others" : "Sign out"}
        danger
        busy={busy}
        onConfirm={() => void go()}
        testID="devices-confirm"
      />
    </Screen>
  );
}

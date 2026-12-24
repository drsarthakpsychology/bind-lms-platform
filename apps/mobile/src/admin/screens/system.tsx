import { KeyRound, Plus } from "lucide-react-native";
import { openLink } from "@/lib/open";
import * as React from "react";
import { Share, View } from "react-native";

import { Button, Field, Row, RowList, RowsSkeleton, Sheet, T } from "@/ds";
import { EmptyState, Screen, Locked } from "../ui";
import { toast } from "@/ds/toast";
import { config } from "@/lib/config";
import { space, useTheme } from "@/theme";
import { adminCalls, useAdminAction, useRefreshAdmin, useSystem } from "../api";
import type { NewSupportKey, SupportKeyView } from "../extra";
import { ago, day } from "../format";
import { announce, Block, ConfirmSheet, Loaded, Meter, MoreMenu, Notice, Quiet, SmallButton, Status, SwipeRow } from "../kit";
import { useAdminRole, VIEW_ONLY_LINE } from "../role";
import { ApiFailure } from "@/api/errors";
import { STEP_WORD, stepsSummary, useDatabaseSteps } from "../ops";

/**
 * Database updates: which pending steps are not pasted yet, read only,
 * checked on the server. A Super Admin also sees each step's file name.
 */
function DatabaseSteps() {
  const q = useDatabaseSteps();
  // An older server without the route: nothing to show, not an error.
  if (!q.data && q.error instanceof ApiFailure && q.error.code === "not_found") return null;
  if (!q.data) return q.isError ? <Block title="Database updates"><Quiet>Could not check the database updates. Pull down to try again.</Quiet></Block> : null;
  const d = q.data;
  return (
    <Block title="Database updates" count={d.waiting || undefined} testID="db-steps">
      <T v="small" tone="muted">
        {stepsSummary(d.steps)}
      </T>
      <RowList>
        {d.steps.map((x) => (
          <Row key={x.id} testID={`db-step-${x.id}`} title={x.title} meta={[x.turnsOn, x.note ?? null, x.file ? `File: ${x.file}` : null].filter(Boolean).join(" ")} trailing={<Status tone={STEP_WORD[x.state].tone}>{STEP_WORD[x.state].label}</Status>} />
        ))}
      </RowList>
    </Block>
  );
}

export const KEY_LABEL_MAX = 60;
/** The website's labelProblem (src/lib/auth/support-keys.ts). Pure, so it is tested. */
export function keyLabelProblem(label: string): string | null {
  const l = label.trim();
  if (!l) return "Give the key a name, for example who uses it.";
  if (l.length > KEY_LABEL_MAX) return `Keep the name under ${KEY_LABEL_MAX} characters.`;
  return null;
}

/** The full key, shown once with Copy. Closing it means it is gone for good. */
function ShowOnce({ k, onClose }: { k: NewSupportKey | null; onClose: () => void }) {
  const c = useTheme();
  // The phone's share sheet has Copy; the key is also selectable on screen.
  const copy = async () => {
    if (!k) return;
    try {
      await Share.share({ message: k.plain });
    } catch {
      toast.show("Could not open sharing. Press and hold the key to copy it.");
    }
  };
  return (
    <Sheet open={!!k} onClose={onClose} title="Your new key" testID="key-once">
      {k ? (
        <View style={{ gap: space[4] }}>
          <Notice tone="warn">This is the only time it is shown. Copy it now and keep it somewhere safe.</Notice>
          <View style={{ padding: space[4], borderRadius: 10, backgroundColor: c.tint }}>
            <T v="bodyStrong" selectable num testID="key-plain">
              {k.plain}
            </T>
          </View>
          <Button label="Copy or share the key" onPress={() => void copy()} testID="key-copy" />
          <Button kind="text" full label="I have saved it" onPress={onClose} testID="key-done" />
        </View>
      ) : null}
    </Sheet>
  );
}

function KeyLine({ k, onAsk }: { k: SupportKeyView; /** Not given to view-only admins. */ onAsk?: (what: "rotate" | "revoke") => void }) {
  const c = useTheme();
  const live = !k.revokedAt;
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
    <View style={{ flex: 1, minWidth: 0 }}>
    <Row
      testID={`key-${k.id}`}
      icon={<KeyRound size={20} color={live ? c.ink : c.muted} />}
      title={`${k.label} · ending ${k.last4}`}
      meta={live ? [`Made ${day(k.createdAt, true)}${k.createdByEmail ? ` by ${k.createdByEmail}` : ""}`, k.lastUsedAt ? `used ${ago(k.lastUsedAt).toLowerCase()}` : "never used"].join(" · ") : `Stopped ${day(k.revokedAt, true)}${k.revokedByEmail ? ` by ${k.revokedByEmail}` : ""}`}
      trailing={<Status tone={live ? "ok" : "quiet"}>{live ? "Works" : "Stopped"}</Status>}
    />
    </View>
    {live && onAsk ? (
      <MoreMenu
        title={k.label}
        label={`More for ${k.label}`}
        testID={`key-more-${k.id}`}
        items={[
          { label: "Change the key", meta: "The old one stops. You get a new one to share.", onPress: () => onAsk("rotate"), testID: `key-rotate-${k.id}` },
          { label: "Stop this key", meta: "Nobody can use it again.", danger: true, onPress: () => onAsk("revoke"), testID: `key-revoke-${k.id}` },
        ]}
      />
    ) : null}
    </View>
  );
}

/**
 * System: support keys (sign in to a student's account to help them), and how
 * full things are. Keys can be made, changed and stopped by a Super Admin.
 */
export function AdminSystemScreen() {
  const q = useSystem();
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const { refresh, refreshing } = useRefreshAdmin();
  const [naming, setNaming] = React.useState(false);
  const [label, setLabel] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [once, setOnce] = React.useState<NewSupportKey | null>(null);
  const [ask, setAsk] = React.useState<{ k: SupportKeyView; what: "rotate" | "revoke" } | null>(null);
  const [legacy, setLegacy] = React.useState(false);

  const make = async () => {
    const p = keyLabelProblem(label);
    if (p) return setError(p);
    setError(null);
    const r = await run("support-key", () => adminCalls.makeKey(label.trim()));
    if (r?.plain) {
      setNaming(false);
      setLabel("");
      setOnce(r);
      announce("New key made. It is shown once.");
    }
  };
  return (
    <Screen title="System" testID="admin-system" gap={space[5]} onRefresh={refresh} refreshing={refreshing}>
      <Loaded q={q} soon what="system" skeleton={<RowsSkeleton rows={4} />}>
        {(d) => {
          const liveKeys = d.keys.filter((k) => !k.revokedAt);
          return (
            <>
              {!d.ready ? <Notice tone="warn">Support keys need a database update first. See the updates further down this page.</Notice> : null}
              <Block title="Support keys" count={liveKeys.length || undefined} action={canWrite && liveKeys.length < d.maxLive ? { label: "Make a key", onPress: () => setNaming(true), testID: "key-make" } : undefined}>
                <T v="small" tone="muted">
                  A key lets a helper sign in to a student's account to sort out a problem. Give each helper their own.
                </T>
                {d.keys.length ? (
                  <RowList>
                    {d.keys.map((k) => (
                      <SwipeRow key={k.id} enabled={canWrite && !k.revokedAt} action={{ label: "Stop", danger: true, onPress: () => setAsk({ k, what: "revoke" }) }} testID={`swipe-key-${k.id}`}>
                        <KeyLine k={k} onAsk={canWrite ? (what) => setAsk({ k, what }) : undefined} />
                      </SwipeRow>
                    ))}
                  </RowList>
                ) : (
                  <EmptyState mood="empty" title="No keys yet" body={canWrite ? "Make one for each person who helps students sign in." : undefined} />
                )}
                {d.legacyKeyOn ? (
                  <Notice tone="warn" action={<Locked><SmallButton label="Turn it off" danger onPress={() => setLegacy(true)} testID="key-legacy" /></Locked>}>
                    The older shared key still works. Turn it off once everyone has their own.
                  </Notice>
                ) : null}
                {!canWrite ? <Quiet>{VIEW_ONLY_LINE}</Quiet> : null}
              </Block>
              {d.uses.length ? (
                <Block title="Recent sign-ins with a key">
                  <RowList>
                    {d.uses.slice(0, 5).map((u, i) => (
                      <Row key={`${u.at}-${i}`} title={u.email} meta={ago(u.at)} />
                    ))}
                  </RowList>
                </Block>
              ) : null}
              {d.usage.length ? (
                <Block title="How full things are">
                  <View style={{ gap: space[3] }}>
                    {d.usage.map((u) => (
                      <View key={u.label} style={{ gap: space[1] }} testID={`usage-${u.label}`}>
                        {/* Label and value share a line while they fit; with large text or a long label the value moves under it (never on top of it). */}
                        <View accessible accessibilityLabel={`${u.label}: ${u.value}`} style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", columnGap: space[3], rowGap: 2, paddingVertical: space[2] }}>
                          <T v="bodyStrong" style={{ flexShrink: 1 }}>
                            {u.label}
                          </T>
                          <T v="small" tone="muted" num>
                            {u.value}
                          </T>
                        </View>
                        {u.pct !== null ? <Meter pct={u.pct} tone={u.pct > 80 ? "warn" : "info"} /> : null}
                      </View>
                    ))}
                  </View>
                </Block>
              ) : null}
              <DatabaseSteps />
              <Button kind="text" full label="Admins and switches on the website" onPress={() => void openLink(`${config.site}/admin/management`)} />
            </>
          );
        }}
      </Loaded>
      <Sheet open={naming} onClose={() => setNaming(false)} title="Make a support key" testID="key-name-sheet">
        <View style={{ gap: space[4] }}>
          <Field label="Who uses it" value={label} onChangeText={setLabel} error={error} maxLength={KEY_LABEL_MAX} hint="For example: Kavya's laptop" testID="key-label" />
          <Button label="Make the key" icon={<Plus size={20} />} busy={busy === "support-key"} onPress={() => make()} testID="key-create" />
        </View>
      </Sheet>
      <ConfirmSheet
        open={!!ask}
        onClose={() => setAsk(null)}
        title={ask?.what === "rotate" ? `Change the key for ${ask.k.label}?` : `Stop ${ask?.k.label ?? "this key"}?`}
        body={ask?.what === "rotate" ? "The old key stops working now and a new one with the same name is shown once." : "It stops working at once. It stays in the list, greyed out, for the record."}
        confirm={ask?.what === "rotate" ? "Change the key" : "Stop this key"}
        danger
        busy={busy === "support-key"}
        onConfirm={() => {
          const a = ask;
          if (!a) return;
          void run("support-key", () => (a.what === "rotate" ? adminCalls.rotateKey(a.k.id) : adminCalls.revokeKey(a.k.id).then(() => null)), { done: a.what === "revoke" ? "Stopped" : undefined }).then((r) => {
            setAsk(null);
            if (r && "plain" in r && r.plain) setOnce(r);
          });
        }}
        testID="confirm-key"
      />
      <ConfirmSheet open={legacy} onClose={() => setLegacy(false)} title="Turn off the older key?" body="Anyone still using it will need their own named key." confirm="Turn it off" danger busy={busy === "support-key"} onConfirm={() => void run("support-key", () => adminCalls.revokeLegacyKey(), { done: "The older key is off" }).then(() => setLegacy(false))} testID="confirm-legacy" />
      <ShowOnce k={once} onClose={() => setOnce(null)} />
    </Screen>
  );
}

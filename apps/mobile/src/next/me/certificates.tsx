import { useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as React from "react";
import { View } from "react-native";

import type { BadgeProgress, CertificatePdfLink, Credential } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { useAchievements, useMe } from "@/api/queries";
import { api } from "@/auth";
import { useMyRequests } from "@/course-end/api";
import { openLink } from "@/lib/open";
import { Badge, Button, Card, Empty, Facts, Group, KeyValue, Load, open, Panel, Press, Quiet, Row, say, Screen, T, useLook, useRoom } from "@/next/kit";
import { shareLinkText } from "@/share/capture";
import { linkedInUrl, shareText, verifyUrlOf } from "@/share/card-model";
import { badgeWord } from "./badge";
import { CertificatePaper } from "./certificate-paper";
import { courseCertificate } from "./journey";
import { Bar } from "./parts";
import { InkStamp, StampGrid } from "./stamp";
import { dayMonth, many, stampDay } from "./words";

/** How far a thing still to earn is: "6 of 30 days" is a fifth. */
const partOf = (p: string): number => {
  const m = /(\d+)\s*(?:of|\/)\s*(\d+)/.exec(p);
  return m && Number(m[2]) ? Number(m[1]) / Number(m[2]) : 0;
};

export function CertificatesPage() {
  const l = useLook();
  const q = useAchievements();
  const me = useMe().data;
  const asks = useMyRequests().data;
  const [badge, setBadge] = React.useState<Credential | BadgeProgress | null>(null);
  const [all, setAll] = React.useState(false);
  const given = q.data?.earned.filter((c) => c.status === "issued" || c.status === "revoked") ?? [];
  const certs = given.filter((c) => c.type === "certificate");
  const badges = given.filter((c) => c.type === "badge");
  const mine = !!courseCertificate(q.data);
  const asked = asks?.items.find((r) => r.kind === "certificate" && (r.status === "waiting" || r.status === "preparing"));
  // Once it is given, the same request is for the printed copy. The newest one that was not declined says where it is.
  const copy = mine ? asks?.items.find((r) => r.kind === "certificate" && r.status !== "declined" && r.status !== "withdrawn") : undefined;
  return (
    <Screen title="Certificates" back={me?.access?.lecturesOnly ? "/lo/me" : "/me"} onRefresh={() => q.refetch()} testID="certificates">
      <Load q={q} skeleton="card" what="your certificates">
        {(a) => {
          const cols = l.fit === "wide" ? (l.tablet ? 5 : 3) : 2;
          const size = Math.min(128, Math.floor(((l.tablet ? 620 : l.width) - 64 - (cols - 1) * 8) / cols));
          const todo = a.progress.filter((b) => !b.earned);
          return (
            <>
              {certs[0] ? <Sheet c={certs[0]} name={me?.name ?? "You"} /> : (
                <Empty title="Your first certificate comes here" pose="think" button={me?.access?.lecturesOnly ? "See my lectures" : "See what is missing"} onPress={() => open(me?.access?.lecturesOnly ? "/lo/lectures" : "/journey")}>
                  You also get one for each module you finish.
                </Empty>
              )}
              {certs.slice(1).map((c) => (
                <Row key={c.credentialId} icon="certificate" title={c.title} sub={`Given ${dayMonth(c.issuedAt)}`} to={`/certificate/${c.credentialId}`} more={c.status === "revoked" ? <Badge tone="problem">Taken back</Badge> : undefined} />
              ))}
              {!mine && asks?.ready && asks.certificate ? (
                <Row icon="send" title={asked ? "You asked for your certificate" : "Ask for my certificate"} sub={asked ? "See where it stands" : "The one for the whole course"} to={asked ? "/requests" : "/requests?ask=certificate"} testID="cert-ask" />
              ) : null}
              {mine && asks?.ready && asks.certificate && copy?.step !== "collected" ? (
                <Row icon={copy ? "paper" : "send"} title={copy ? "You asked for a printed copy" : "Ask for a printed copy"} sub={copy ? "See where it stands" : "Collect it, or get it by post"} to={copy ? "/requests" : "/requests?ask=certificate"} testID="cert-print" />
              ) : null}
              <Group title={badges.length ? many(badges.length, "badge") : "Badges"}>
                {badges.length ? (
                  <Card testID="badges">
                    <StampGrid size={size} gap={8}>
                      {(all ? badges : badges.slice(0, cols * 3)).map((b, i) => (
                        <Press key={b.credentialId} onPress={() => setBadge(b)} label={`${b.title}, ${dayMonth(b.issuedAt)}`} style={{ minWidth: 0 }}>
                          <InkStamp id={b.credentialId} i={i} size={size} shape="flower" top="BADGE" big={badgeWord(b)} bottom={stampDay(b.issuedAt)} colour={b.status === "revoked" ? l.c.soft : l.c.leaf} />
                        </Press>
                      ))}
                    </StampGrid>
                    {!all && badges.length > cols * 3 ? <Quiet onPress={() => setAll(true)}>{`Show all ${badges.length}`}</Quiet> : null}
                  </Card>
                ) : (
                  <Card>
                    <T tone="soft">Badges come from studying, practising and finishing lectures.</T>
                  </Card>
                )}
              </Group>
              {todo.length ? (
                <Group title="On the way">
                  <Card gap={18}>
                    {todo.slice(0, 6).map((b) => (
                      <Bar key={b.id} title={b.title} sub={b.progress} part={partOf(b.progress)} />
                    ))}
                  </Card>
                </Group>
              ) : null}
            </>
          );
        }}
      </Load>
      <Panel open={!!badge} onClose={() => setBadge(null)} title={badge?.title ?? ""}>
        {badge && "credentialId" in badge ? (
          <>
            {badge.description ? <T>{badge.description}</T> : null}
            <Facts items={[{ icon: "calendar", text: `Given ${dayMonth(badge.issuedAt)}` }, badge.status === "revoked" ? { icon: "warn", tone: "problem", text: badge.revokeReason ? `Taken back: ${badge.revokeReason}` : "Taken back" } : null]} />
            {badge.status === "issued" ? (
              <Quiet icon="share" onPress={() => void shareLinkText(shareText(badge), badge.title)}>
                Share it
              </Quiet>
            ) : null}
          </>
        ) : null}
      </Panel>
    </Screen>
  );
}

function Sheet({ c, name }: { c: Credential; name: string }) {
  const room = useRoom();
  return (
    <Press onPress={() => open(`/certificate/${c.credentialId}`)} label={`Certificate: ${c.title}`} testID="cert-first" style={{ alignItems: "center" }}>
      <CertificatePaper c={c} name={name} width={Math.min(room, 520)} />
    </Press>
  );
}

async function pdf(id: string): Promise<boolean> {
  try {
    const link = await api.get<CertificatePdfLink>(`/achievements/${encodeURIComponent(id)}/pdf`);
    return await openLink(link.url);
  } catch (e) {
    say(messageOf(e));
    return false;
  }
}

/** One certificate: the sheet, then what you can do with it. */
export function CertificatePage() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useAchievements();
  const me = useMe().data;
  const room = useRoom();
  const c = q.data?.earned.find((x) => x.credentialId === String(id));
  const off = c?.status === "revoked";
  const late = !!c?.expiresAt && c.expiresAt < new Date().toISOString();
  return (
    <Screen
      title="Certificate"
      under={off ? "This one was taken back" : undefined}
      back="/certificates"
      onRefresh={() => q.refetch()}
      testID="certificate"
      dock={
        c && !off ? (
          <Button icon="share" onPress={() => void shareLinkText(shareText(c), c.title)} testID="certificate-share">
            Share it
          </Button>
        ) : undefined
      }
    >
      <Load q={q} skeleton="card" what="this certificate">
        {() =>
          c ? (
            <>
              <View style={{ alignItems: "center", opacity: off ? 0.45 : 1 }}>
                <CertificatePaper c={c} name={me?.name ?? "You"} width={Math.min(room, 560)} />
              </View>
              {off ? (
                <Card tone="problem">
                  <T>{c.revokeReason ? `The reason: ${c.revokeReason}` : "Message Kavya if you think this is wrong."}</T>
                  <Quiet icon="message" onPress={() => open("/help/message")}>
                    Message Kavya
                  </Quiet>
                </Card>
              ) : (
                <>
                  <Row icon="download" title="Save the PDF" sub="To print it or send it to your college" onPress={() => void pdf(c.credentialId)} testID="certificate-pdf" />
                  <Row icon="check" title="The page that proves it" sub="Anybody can open it and see that it is real" to={`/verify/${c.credentialId}`} testID="certificate-verify" />
                  <Row
                    icon="copy"
                    title="Copy the link"
                    sub="For your CV"
                    onPress={() => {
                      void Clipboard.setStringAsync(verifyUrlOf(c)).then(() => say("Copied"));
                    }}
                  />
                  <Row icon="people" title="Add it to LinkedIn" onPress={() => void openLink(linkedInUrl(c))} testID="certificate-linkedin" />
                </>
              )}
              <Card>
                <KeyValue items={([["For", c.title], ["Given", dayMonth(c.issuedAt)], c.expiresAt ? [late ? "Ended" : "Valid until", dayMonth(c.expiresAt)] : null, ["Number", c.credentialId]] as ([string, string] | null)[]).filter((x): x is [string, string] => !!x && !!x[1])} />
              </Card>
            </>
          ) : (
            <Empty title="This certificate is not here" button="All my certificates" onPress={() => open("/certificates")}>
              It may belong to another account.
            </Empty>
          )
        }
      </Load>
    </Screen>
  );
}

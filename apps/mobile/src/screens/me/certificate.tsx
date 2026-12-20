import { Stack, useLocalSearchParams } from "expo-router";
import { pushOnce } from "@/api/prefetch";
import { Download, Share2 } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { Credential } from "@/api/contract";
import { useAchievements, useMe } from "@/api/queries";
import { Button, Row, Screen, Sheet, Skeleton, T } from "@/ds";
import { openLink } from "@/lib/open";
import { Enter } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";
import { canShare, linkedInUrl } from "@/share/card-model";
import { SharePanel } from "@/share/panel";
import { downloadCertificate, issued } from "./certificates";
import { Group, Load, QuietNote } from "./parts";

/**
 * One certificate (docs/DESIGN.md, "Certificate"): the page shown whole on the
 * layer, its facts under it, then Download (lime, in the footer) and Share
 * (quiet). No companion here. The page drawn on the phone is a preview made
 * from the certificate's own facts; the real page is the PDF.
 */

/** The certificate as a printed page: paper, a double rule, the facts. Not restyled by the theme beyond the paper tone. */
export function CertificatePage({ x, name }: { x: Credential; name: string | null }) {
  const c = useTheme();
  const date = issued(x.issuedAt);
  return (
    <View testID="cert-page" accessible accessibilityRole="image" accessibilityLabel={`Certificate. ${x.title}.${name ? ` Awarded to ${name}.` : ""}${date ? ` Issued ${date}.` : ""}`} style={{ backgroundColor: c.paper, borderRadius: layout.radius, padding: space[2], aspectRatio: 842 / 595, borderWidth: 1, borderColor: c.paperLine }}>
      <View style={{ flex: 1, borderWidth: 2, borderColor: c.onPaper, borderRadius: 10, padding: 3 }}>
        <View style={{ flex: 1, borderWidth: 1, borderColor: c.paperLine, borderRadius: 7, alignItems: "center", justifyContent: "center", paddingHorizontal: space[4], gap: 3 }}>
          <T maxFontSizeMultiplier={1} style={{ fontFamily: fonts.wordmark, fontSize: 15, lineHeight: 18, color: c.onPaper }}>
            VIBHA
          </T>
          <T v="caption" maxFontSizeMultiplier={1} style={{ color: c.onPaper, opacity: 0.7 }}>
            School of Psychology
          </T>
          <T center maxFontSizeMultiplier={1} numberOfLines={2} adjustsFontSizeToFit style={{ fontFamily: fonts.h1, fontSize: 19, lineHeight: 23, color: c.onPaper, marginTop: space[2] }}>
            {x.title}
          </T>
          {name ? (
            <T center maxFontSizeMultiplier={1} numberOfLines={1} style={{ fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: c.onPaper }}>
              Awarded to {name}
            </T>
          ) : null}
          <T center maxFontSizeMultiplier={1} numberOfLines={1} style={{ fontFamily: fonts.medium, fontSize: 10, lineHeight: 14, color: c.onPaper, opacity: 0.7, marginTop: space[1] }}>
            {[x.status === "revoked" ? "Withdrawn" : date, x.credentialId].filter(Boolean).join(" · ")}
          </T>
        </View>
      </View>
    </View>
  );
}

export function CertificateScreen() {
  const c = useTheme();
  const { id = "", share } = useLocalSearchParams<{ id: string; share?: string }>();
  const q = useAchievements();
  const name = useMe().data?.name ?? null;
  const cert = q.data?.earned.find((x) => x.credentialId === id);
  const badge = cert?.type === "badge";
  const live = cert?.status === "issued";
  // Opened from the "Certificate earned" moment's Share: the share sheet opens once the certificate is here.
  const [sharing, setSharing] = React.useState(false);
  const asked = React.useRef(false);
  React.useEffect(() => {
    if (share === "1" && !asked.current && cert && canShare(cert) && !badge) {
      asked.current = true;
      setSharing(true);
    }
  }, [share, cert, badge]);
  return (
    <Screen
      testID="certificate"
      title={cert?.title ?? (badge ? "Badge" : "Certificate")}
      lead={cert ? (cert.status === "revoked" ? "Withdrawn" : `${badge ? "Earned" : "Issued"} ${issued(cert.issuedAt)}`) : undefined}
      gap={space[5]}
      footer={
        live && !badge ? (
          <View style={{ flexDirection: "row", gap: space[3] }}>
            <Button style={{ flex: 1 }} label="Download" icon={<Download size={18} color={c.onLime} />} onPress={() => void downloadCertificate(String(id))} testID="cert-download" />
            <Button style={{ flex: 1 }} kind="quiet" label="Share" icon={<Share2 size={18} color={c.ink} />} onPress={() => setSharing(true)} testID="cert-share" />
          </View>
        ) : undefined
      }
    >
      <Stack.Screen options={{ title: "" }} />
      <Load q={q} what="this certificate" skeleton={<Skeleton r={layout.radius} style={{ width: "100%", aspectRatio: 842 / 595 }} />}>
        {(a) => {
          const x = a.earned.find((e) => e.credentialId === id);
          if (!x) return <QuietNote testID="cert-missing" title="Certificate not found" body="It may have been withdrawn. Message us if you think this is wrong." action={{ label: "Open help", onPress: () => pushOnce("/help") }} />;
          // A badge (a notification or a link can open one here): no PDF, its share image instead of a page.
          if (x.type === "badge") {
            const withdrawn = x.status === "revoked";
            return (
              <View style={{ gap: space[5] }} testID="cert-badge">
                {x.description ? <T v="reading">{x.description}</T> : null}
                {canShare(x) ? <SharePanel c={x} name={name} testID="cert-badge-share" /> : <T tone="muted">{withdrawn ? "This badge was withdrawn." : "This badge is waiting for approval."}</T>}
              </View>
            );
          }
          return (
            <View style={{ gap: space[5] }}>
              <Enter i={0} kind="pop">
                <CertificatePage x={x} name={name} />
              </Enter>
              {x.description ? <T v="reading">{x.description}</T> : null}
              <Group title="About this certificate">
                <Row title="Issued" trailing={x.status === "revoked" ? "Withdrawn" : issued(x.issuedAt)} />
                <Row title="Certificate number" meta={x.credentialId} />
                {x.verifyUrl ? <Row testID="cert-check" title="Public check page" meta="Anyone with the link can check it is real" onPress={() => void openLink(x.verifyUrl!)} /> : null}
                {canShare(x) ? <Row testID="cert-linkedin-row" title="Add to LinkedIn profile" meta="Fills in the certificate for you" onPress={() => void openLink(linkedInUrl(x))} /> : null}
              </Group>
              {x.status === "revoked" && x.revokeReason ? (
                <T v="small" tone="muted">
                  {x.revokeReason}
                </T>
              ) : null}
            </View>
          );
        }}
      </Load>
      {cert && canShare(cert) && !badge ? (
        <Sheet open={sharing} onClose={() => setSharing(false)} title="Share your certificate" testID="cert-share-sheet">
          <SharePanel c={cert} name={name} testID="cert-share-panel" />
        </Sheet>
      ) : null}
    </Screen>
  );
}

import { Briefcase, Image as ImageIcon, Link2 } from "lucide-react-native";
import * as React from "react";
import { useWindowDimensions, View } from "react-native";

import type { Credential } from "@/api/contract";
import { Button, Chips, T } from "@/ds";
import { toast } from "@/ds/toast";
import { openLink } from "@/lib/open";
import { layout, space, useTheme } from "@/theme";
import { ShareCardSvg, type CardSvgHandle } from "./card";
import { cardModel, linkedInUrl, shareText, type CardSize } from "./card-model";
import { shareCard, shareLinkText } from "./capture";

const SIZES: { id: CardSize; name: string }[] = [
  { id: "story", name: "Story" },
  { id: "square", name: "Post" },
];

/**
 * Share a badge or certificate the way NGL does: a ready-made image, shown
 * here as it will look, then the phone's share sheet (Instagram Story,
 * WhatsApp, LinkedIn, any app). Story is the tall image for Instagram and
 * WhatsApp status; Post is the square one for a feed or LinkedIn. A
 * certificate also goes straight into the LinkedIn profile. Only for what is
 * issued (the caller checks with canShare).
 */
export function SharePanel({ c, name, testID = "share" }: { c: Credential; name: string | null; testID?: string }) {
  const t = useTheme();
  const { width: screenW } = useWindowDimensions();
  const [size, setSize] = React.useState<CardSize>("story");
  const [busy, setBusy] = React.useState(false);
  const svg = React.useRef<CardSvgHandle | null>(null);
  const m = React.useMemo(() => cardModel(c, name, size), [c, name, size]);
  const room = Math.max(200, Math.min(screenW, 640) - layout.gutter * 2);
  const previewW = size === "story" ? Math.min(220, room) : Math.min(280, room);
  const text = shareText(c);
  const title = c.type === "certificate" ? "Share your certificate" : "Share your badge";

  const shareImage = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const how = await shareCard({ svg: svg.current, size, id: c.credentialId, text, title });
      if (how === "text") toast.show("The image could not be made, so the link was shared.");
      else if (how === "none") toast.show("Sharing did not open on this phone.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View testID={testID} style={{ gap: space[4] }}>
      <Chips label="Image size" options={SIZES} value={size} onChange={setSize} />
      <View style={{ alignItems: "center" }}>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={`${m.eyebrow === "BADGE EARNED" ? "Badge" : "Certificate"} image. ${c.title}.${m.name ? ` ${m.name}.` : ""}${m.date ? ` ${m.date}.` : ""}`}
          style={{ borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: t.hairline }}
        >
          <ShareCardSvg ref={svg} m={m} width={previewW} testID={`${testID}-card-${size}`} />
        </View>
      </View>
      <Button label="Share image" busy={busy} icon={<ImageIcon size={18} color={t.onLime} />} onPress={() => void shareImage()} testID={`${testID}-image`} />
      {c.type === "certificate" ? (
        <Button kind="quiet" label="Add to LinkedIn profile" icon={<Briefcase size={18} color={t.ink} />} onPress={() => void openLink(linkedInUrl(c))} testID={`${testID}-linkedin`} />
      ) : null}
      <Button kind="text" label="Share link only" icon={<Link2 size={18} color={t.ink} />} onPress={() => void shareLinkText(text, title)} testID={`${testID}-link`} />
      <T v="small" tone="muted" center>
        {size === "story" ? "For Instagram, pick Instagram and then Story." : "Fits a post on Instagram, LinkedIn or WhatsApp."}
      </T>
    </View>
  );
}

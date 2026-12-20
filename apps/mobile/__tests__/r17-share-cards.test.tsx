/** Badges and certificates: share images, LinkedIn, badge marks, links into the app, and the check page for a badge. */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as Sharing from "expo-sharing";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Share } from "react-native";

import type { Credential } from "@/api/contract";
import { achievements } from "@/api/mock/fixtures";
import { session } from "@/auth";
import { openLink } from "@/lib/open";
import { pathFromLink } from "@/nav/targets";
import { CertificateScreen } from "@/screens/me/certificate";
import { CertificatesScreen, stillToEarn } from "@/screens/me/certificates";
import { VerifyScreen } from "@/screens/me/verify";
import { cardFileName, shareCard, shareToInstagramStory } from "@/share/capture";
import * as StoryShare from "../modules/story-share/src";
import { badgeGlyph, canShare, cardModel, linkedInUrl, shareText, shortLink, verifyUrlOf, wrapLines } from "@/share/card-model";
import { render } from "./utils";

jest.mock("../modules/story-share/src", () => ({
  canHandToInstagram: jest.fn(() => false),
  hasInstagram: jest.fn(async () => false),
  shareToInstagram: jest.fn(async () => "missing"),
}));
jest.mock("expo-file-system/legacy", () => ({ getContentUriAsync: jest.fn(async (u: string) => `content://app.files/${u.split("/").pop()}`) }));
jest.mock("@/lib/open", () => ({ openLink: jest.fn(async () => true) }));
jest.mock("expo-sharing", () => ({ isAvailableAsync: jest.fn(async () => true), shareAsync: jest.fn(async () => undefined) }));
const written: { uri: string; text: string; encoding?: string }[] = [];
jest.mock("expo-file-system", () => {
  class File {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = parts.map((p) => (typeof p === "string" ? p : "cache")).join("/");
    }
    get exists() {
      return false;
    }
    delete() {}
    async write(text: string, o?: { encoding?: string }) {
      (globalThis as unknown as { __written: { uri: string; text: string; encoding?: string }[] }).__written.push({ uri: this.uri, text, encoding: o?.encoding });
    }
  }
  return { File, Paths: { cache: "cache", document: "document" } };
});
(globalThis as unknown as { __written: typeof written }).__written = written;

const open = openLink as jest.Mock;
const shareAsync = Sharing.shareAsync as jest.Mock;
const cert = achievements.earned.find((x) => x.type === "certificate")!;
const badge = achievements.earned.find((x) => x.credentialId === "VIBHA-B-ms-case-10")!;
const PNG = "iVBORw0KGgo".padEnd(200, "A");

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  open.mockClear();
  shareAsync.mockClear();
  written.length = 0;
});
afterEach(() => (useLocalSearchParams as jest.Mock).mockReturnValue({}));

describe("what a share card says", () => {
  it("a badge's mark: the server's character, the star for an icon name or nothing", () => {
    expect(badgeGlyph("◆")).toBe("◆");
    expect(badgeGlyph("🎓")).toBe("🎓");
    expect(badgeGlyph("flame")).toBe("★");
    expect(badgeGlyph(null)).toBe("★");
  });

  it("a badge gets the website's check page, which the server does not send for badges", () => {
    expect(badge.verifyUrl).toBeNull();
    expect(verifyUrlOf(badge)).toBe("https://vibhapsychology.com/verify/VIBHA-B-ms-case-10");
    expect(verifyUrlOf(cert)).toBe(cert.verifyUrl);
    expect(shortLink(verifyUrlOf(badge))).toBe("vibhapsychology.com/verify/VIBHA-B-ms-case-10");
  });

  it("only issued ones can be shared", () => {
    expect(canShare(cert)).toBe(true);
    expect(canShare({ ...badge, status: "revoked" })).toBe(false);
    expect(canShare({ ...badge, status: "draft" })).toBe(false);
    expect(canShare(achievements.progress[0])).toBe(false);
  });

  it("wraps a long name into lines that fit, and marks a cut", () => {
    expect(wrapLines("Module 1: Foundations of clinical work", 16, 3)).toEqual(["Module 1:", "Foundations of", "clinical work"]);
    const cut = wrapLines("one two three four five six seven eight nine ten", 10, 2);
    expect(cut).toHaveLength(2);
    expect(cut[1]!.endsWith("...")).toBe(true);
    for (const l of wrapLines("Supercalifragilisticexpialidocious words", 12, 3)) expect(l.length).toBeLessThanOrEqual(12);
  });

  it("the card's words: no dashes, the student's name, India's date, both sizes", () => {
    for (const size of ["story", "square"] as const) {
      for (const c of [cert, badge]) {
        const m = cardModel(c, "Ananya Mehta", size);
        const all = [m.eyebrow, ...m.title, m.name, m.date, m.line, m.link].join(" ");
        expect(all).not.toMatch(/[\u2013\u2014]/);
        expect(m.name).toBe("Ananya Mehta");
        expect(m.title.join(" ").replace(/\.\.\.$/, "")).toBeTruthy();
      }
    }
    expect(cardModel(cert, null, "story").name).toBeNull();
    expect(cardModel(cert, "", "story").eyebrow).toBe("CERTIFICATE EARNED");
    expect(cardModel(badge, "", "square").eyebrow).toBe("BADGE EARNED");
    expect(cardModel(badge, "", "square").glyph).toBe("⌕");
    expect(cardModel(cert, "", "story").date).toMatch(/2026/);
    expect(shareText(badge)).toContain("https://vibhapsychology.com/verify/VIBHA-B-ms-case-10");
  });

  it("LinkedIn's add-certification link is filled in (the website's builder)", () => {
    const url = linkedInUrl(cert);
    expect(url.startsWith("https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&")).toBe(true);
    expect(url).toContain(`name=${encodeURIComponent(cert.title)}`);
    expect(url).toContain("organizationName=VIBHA%20School%20of%20Psychology");
    expect(url).toContain("issueYear=2026&issueMonth=11");
    expect(url).toContain(`certUrl=${encodeURIComponent(cert.verifyUrl!)}`);
    expect(url).toContain(`certId=${cert.credentialId}`);
    expect(linkedInUrl({ ...cert, issuedAt: null })).not.toContain("NaN");
  });
});

describe("making and sharing the image", () => {
  it("saves the drawn card as a PNG and opens the share sheet with it", async () => {
    const svg = { toDataURL: (cb: (b: string) => void) => cb(`${PNG}\n`) };
    const how = await shareCard({ svg, size: "story", id: cert.credentialId, text: "t", title: "Share" });
    expect(how).toBe("image");
    expect(written[0]).toEqual({ uri: `cache/${cardFileName(cert.credentialId, "story")}`, text: PNG, encoding: "base64" });
    expect(shareAsync).toHaveBeenCalledWith(expect.stringMatching(/vibha-VIBHA-C2-0123-M1-story\.png$/), expect.objectContaining({ mimeType: "image/png" }));
  });

  it("never a dead button: no drawing (or a failed one) shares the link as text", async () => {
    const spy = jest.spyOn(Share, "share").mockResolvedValue({ action: "sharedAction", activityType: undefined });
    expect(await shareCard({ svg: null, size: "square", id: "x", text: "Check it here", title: "Share" })).toBe("text");
    const broken = { toDataURL: () => { throw new Error("native missing"); } };
    expect(await shareCard({ svg: broken, size: "square", id: "x", text: "Check it here", title: "Share" })).toBe("text");
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ message: "Check it here" }));
    expect(shareAsync).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("Add to Instagram Story", () => {
  const svg = { toDataURL: (cb: (b: string) => void) => cb(PNG) };
  const input = { svg, size: "story" as const, id: cert.credentialId, text: "t", title: "Share" };
  const toIg = StoryShare.shareToInstagram as jest.Mock;
  afterEach(() => toIg.mockReset().mockResolvedValue("missing"));

  it("hands Instagram the image through a content link", async () => {
    toIg.mockResolvedValueOnce("story");
    expect(await shareToInstagramStory(input)).toBe("story");
    expect(toIg).toHaveBeenCalledWith("content://app.files/vibha-VIBHA-C2-0123-M1-story.png", null);
    expect(shareAsync).not.toHaveBeenCalled();
  });

  it("Instagram not on the phone (or an older build): the share sheet opens with the image", async () => {
    expect(await shareToInstagramStory(input)).toBe("image");
    expect(shareAsync).toHaveBeenCalledWith(expect.stringMatching(/story\.png$/), expect.objectContaining({ mimeType: "image/png" }));
  });

  it("the image cannot be made: the link goes as text, never nothing", async () => {
    const spy = jest.spyOn(Share, "share").mockResolvedValue({ action: "sharedAction", activityType: undefined });
    expect(await shareToInstagramStory({ ...input, svg: null })).toBe("text");
    expect(toIg).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("screens", () => {
  it("Certificates: a badge shows its own mark, and an issued badge opens with its share image", async () => {
    await render(<CertificatesScreen />);
    await waitFor(() => expect(screen.getByTestId("badge-mark-VIBHA-B-ms-case-10")).toBeTruthy());
    await fireEvent.press(screen.getByLabelText("Case reader"));
    await waitFor(() => expect(screen.getByTestId("badge-share")).toBeTruthy());
    expect(screen.getByTestId("badge-share-image")).toBeTruthy();
    expect(screen.getByTestId("badge-share-link")).toBeTruthy();
    // LinkedIn's profile form is for certificates only.
    expect(screen.queryByTestId("badge-share-linkedin")).toBeNull();
  });

  it("Certificate: Share opens the image sheet, with Add to LinkedIn profile", async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: cert.credentialId });
    await render(<CertificateScreen />);
    await waitFor(() => expect(screen.getByTestId("cert-share")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("cert-share"));
    await waitFor(() => expect(screen.getByTestId("cert-share-panel")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("cert-share-panel-linkedin"));
    expect(open).toHaveBeenLastCalledWith(linkedInUrl(cert));
  });

  it("Certificate: opened from the moment's Share, the image sheet is already open", async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: cert.credentialId, share: "1" });
    await render(<CertificateScreen />);
    await waitFor(() => expect(screen.getByTestId("cert-share-panel")).toBeTruthy());
  });

  it("Certificate screen opened on a badge: no PDF download, the badge's share image instead", async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: badge.credentialId });
    await render(<CertificateScreen />);
    await waitFor(() => expect(screen.getByTestId("cert-badge-share")).toBeTruthy());
    expect(screen.queryByTestId("cert-download")).toBeNull();
  });

  it("the check page for a badge says badge, not certificate", async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ certificateId: badge.credentialId });
    await render(<VerifyScreen />);
    await waitFor(() => expect(screen.getByText("This badge is genuine")).toBeTruthy());
  });
});

describe("lists and links", () => {
  it("a badge already earned never shows again under still to earn", () => {
    const earned: Credential = { ...badge, title: "Thirty days in a row" };
    expect(stillToEarn({ earned: [earned], progress: achievements.progress }, "badge").map((p) => p.id)).toEqual([]);
    expect(stillToEarn(achievements, "badge").map((p) => p.id)).toEqual(["p-streak-30"]);
  });

  it("a certificate link from the email or a notice opens the certificate in the app", () => {
    expect(pathFromLink("https://vibhapsychology.com/achievements/VIBHA-C2-0123-M1")).toBe("/certificate/VIBHA-C2-0123-M1");
    expect(pathFromLink("/achievements")).toBe("/certificates");
    expect(pathFromLink("https://vibhapsychology.com/verify/VIBHA-B-ms-case-10")).toBe("/verify/VIBHA-B-ms-case-10");
  });
});

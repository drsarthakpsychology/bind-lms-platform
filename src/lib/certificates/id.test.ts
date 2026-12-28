import { describe, expect, it } from "vitest";
import { certificateIdFrom, newCertificateId, normaliseCertificateId, STUDIO_ID_RE } from "./id";

describe("certificate IDs", () => {
  it("are VIBHA-XXXX-XXXX-XXXX with no letters that are misread", () => {
    const ids = Array.from({ length: 200 }, () => newCertificateId());
    for (const id of ids) {
      expect(id).toMatch(STUDIO_ID_RE);
      expect(id.slice(6)).not.toMatch(/[ILOU]/);
    }
    expect(new Set(ids).size).toBe(200);
  });
  it("tidies a hand-typed ID", () => {
    expect(normaliseCertificateId(" vibha-7k3m 9q2p-xw4t ")).toBe("VIBHA-7K3M-9Q2P-XW4T");
    expect(normaliseCertificateId("VIBHA7K3M9Q2PXW4T")).toBe("VIBHA-7K3M-9Q2P-XW4T");
    expect(normaliseCertificateId("VIBHA-OIL0-0000-0000")).toBe("VIBHA-0110-0000-0000");
  });
  it("leaves older long IDs and anything else alone", () => {
    const old = "a".repeat(64);
    expect(normaliseCertificateId(old)).toBe(old);
    expect(normaliseCertificateId("PREVIEW")).toBe("PREVIEW");
    expect(normaliseCertificateId("VIBHA-123")).toBe("VIBHA-123");
  });
  it("never throws on a broken link, and reads an old ID typed in capitals", () => {
    expect(normaliseCertificateId("%")).toBe("%");
    expect(normaliseCertificateId("AB".repeat(32))).toBe("ab".repeat(32));
  });
});

describe("the certificate number box", () => {
  const ID = "VIBHA-7K3M-9Q2P-XW4T";
  it.each([
    ID,
    "  vibha 7k3m 9q2p xw4t ",
    "vibha7k3m9q2pxw4t",
    "7k3m-9q2p-xw4t",
    "VIBHA\u20137K3M\u20139Q2P\u2013XW4T",
    `https://vibhapsychology.com/verify/${ID}`,
    `https://vibhapsychology.com/verify/${ID.toLowerCase()}/?utm_source=x#top`,
    `https://vibhapsychology.com/verify/VIBHA%2D7K3M%2D9Q2P%2DXW4T`,
    `www.vibhapsychology.com/verify/${ID}`,
    `vibhapsychology.com/verify\n${ID}`,
    `https://vibhapsychology.com/achievements/${ID}`,
  ])("reads %s", (raw) => expect(certificateIdFrom(raw)).toBe(ID));
  it("reads the older long number", () => {
    expect(certificateIdFrom(`https://vibhapsychology.com/verify/${"aB".repeat(32)}`)).toBe("ab".repeat(32));
  });
  it.each(["", "   ", "VIBHA-7K3M", "hello", "https://vibhapsychology.com/verify", "https://vibhapsychology.com/verify/", "%", "../admin", "x".repeat(9000)])("does not take %s for a number", (raw) => expect(certificateIdFrom(raw)).toBeNull());
  it("takes only one piece of text", () => {
    expect(certificateIdFrom(undefined)).toBeNull();
    expect(certificateIdFrom([ID])).toBeNull();
  });
});

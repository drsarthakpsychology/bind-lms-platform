import { createPublicKey, verify } from "node:crypto";
import { describe, expect, it } from "vitest";
import { lockFor, publicKeyOf, realEndpoint, signedBy } from "./crypto";

const KEY = "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw";

describe("web notices", () => {
  it("locks a message exactly as the example in RFC 8291", () => {
    const body = lockFor(
      { p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", auth: "BTBZMqHH6r4Tts7J_aSIgg" },
      "When I grow up, I want to be a watermelon",
      { privateKey: Buffer.from(KEY, "base64url"), salt: Buffer.from("DGv6ra1nlYgDCS1FRnbzlw", "base64url") },
    );
    expect(body.toString("base64url")).toBe(
      "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN",
    );
  });
  it("signs for the delivery service's own address, and the signature holds", () => {
    const line = signedBy(KEY, "https://web.push.apple.com/abc", "https://vibha.example", 0);
    const [, token, k] = /^vapid t=(\S+), k=(\S+)$/.exec(line)!;
    const [h, p, s] = token.split(".");
    expect(JSON.parse(Buffer.from(p, "base64url").toString())).toEqual({ aud: "https://web.push.apple.com", exp: 43200, sub: "https://vibha.example" });
    expect(k).toBe(publicKeyOf(KEY));
    const raw = Buffer.from(k, "base64url");
    const key = createPublicKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: raw.subarray(1, 33).toString("base64url"), y: raw.subarray(33).toString("base64url") } });
    expect(verify("sha256", Buffer.from(`${h}.${p}`), { key, dsaEncoding: "ieee-p1363" }, Buffer.from(s, "base64url"))).toBe(true);
  });
  it("sends only to the browser makers", () => {
    expect(["https://fcm.googleapis.com/fcm/send/x", "https://web.push.apple.com/x", "https://updates.push.services.mozilla.com/x"].map(realEndpoint)).toEqual([true, true, true]);
    expect(["http://fcm.googleapis.com/x", "https://127.0.0.1/x", "https://fcm.googleapis.com.evil.test/x", "https://fcm.googleapis.com:8443/x", "nonsense"].some(realEndpoint)).toBe(false);
    expect(publicKeyOf("short")).toBeNull();
  });
});

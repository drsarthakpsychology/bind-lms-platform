import { createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, sign } from "node:crypto";

/**
 * Web notices without a paid service or a package: the browser makers' own
 * delivery (Google, Apple, Mozilla) is free, and only asks that the message is
 * locked for that one browser (RFC 8291) and signed with our key (RFC 8292).
 * Pure: no database, no network. Checked against the example in RFC 8291.
 */
const b64 = (b: Uint8Array | string) => Buffer.from(b as string).toString("base64url");
const un64 = (s: string) => Buffer.from(s, "base64url");
const hkdf = (salt: Buffer, key: Buffer, info: Buffer | string, n: number) => Buffer.from(hkdfSync("sha256", key, salt, info, n));

export type Browser = { endpoint: string; p256dh: string; auth: string };

/** The body to send: only that browser can open it. */
export function lockFor(browser: Pick<Browser, "p256dh" | "auth">, text: string, fixed?: { privateKey: Buffer; salt: Buffer }): Buffer {
  const theirs = un64(browser.p256dh);
  const ours = createECDH("prime256v1");
  if (fixed) ours.setPrivateKey(fixed.privateKey);
  else ours.generateKeys();
  const salt = fixed?.salt ?? randomBytes(16);
  const pub = ours.getPublicKey();
  const secret = hkdf(un64(browser.auth), ours.computeSecret(theirs), Buffer.concat([Buffer.from("WebPush: info\0"), theirs, pub]), 32);
  const cipher = createCipheriv("aes-128-gcm", hkdf(salt, secret, "Content-Encoding: aes128gcm\0", 16), hkdf(salt, secret, "Content-Encoding: nonce\0", 12));
  const size = Buffer.alloc(4);
  size.writeUInt32BE(4096);
  // One record: the text, then 2 for "last one".
  return Buffer.concat([salt, size, Buffer.from([pub.length]), pub, cipher.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
}

/** The public half of our key, for the browser. Null when the private one is not a usable key. */
export function publicKeyOf(privateKey: string): string | null {
  try {
    const raw = un64(privateKey.trim());
    if (raw.length !== 32) return null;
    const e = createECDH("prime256v1");
    e.setPrivateKey(raw);
    return b64(e.getPublicKey());
  } catch {
    return null;
  }
}

/** The line that says the message is from us. `about`: our web address, so the delivery service can reach us. */
export function signedBy(privateKey: string, endpoint: string, about: string, now = Date.now()): string {
  const pub = publicKeyOf(privateKey);
  if (!pub) throw new Error("not a web notice key");
  const p = un64(pub);
  const key = createPrivateKey({ format: "jwk", key: { kty: "EC", crv: "P-256", d: b64(un64(privateKey.trim())), x: b64(p.subarray(1, 33)), y: b64(p.subarray(33)) } });
  const head = `${b64(JSON.stringify({ typ: "JWT", alg: "ES256" }))}.${b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: about }))}`;
  return `vapid t=${head}.${b64(sign("sha256", Buffer.from(head), { key, dsaEncoding: "ieee-p1363" }))}, k=${pub}`;
}

/** Only the browser makers' own delivery addresses: the address comes from the browser, and we send a request to it. */
export function realEndpoint(endpoint: string): boolean {
  try {
    const u = new URL(endpoint);
    return u.protocol === "https:" && !u.port && !u.username && (u.hostname === "fcm.googleapis.com" || /\.push\.apple\.com$|\.push\.services\.mozilla\.com$|\.notify\.windows\.com$/.test(u.hostname));
  } catch {
    return false;
  }
}

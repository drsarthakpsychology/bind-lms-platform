/**
 * Certificate IDs from the studio: VIBHA-XXXX-XXXX-XXXX in Crockford base 32
 * (no I, L, O or U, so nothing is misread when typed from paper). 12 random
 * characters is 60 bits: unguessable, short enough to print and type.
 */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function newCertificateId(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const bytes = random(12);
  let s = "";
  for (let i = 0; i < 12; i++) s += ALPHABET[bytes[i] & 31];
  return `VIBHA-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8, 12)}`;
}

export const STUDIO_ID_RE = /^VIBHA-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;

/** Percent codes undone; a broken one ("%zz") is left as it was typed. */
function decoded(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/**
 * Tidy an ID typed or scanned by a person: upper case, O read as 0, I and L
 * as 1, spaces dropped. Older 64-character IDs are lower case throughout.
 */
export function normaliseCertificateId(raw: string): string {
  const t = decoded(String(raw ?? "")).trim();
  if (/^[0-9a-f]{32,64}$/i.test(t)) return t.toLowerCase();
  const up = t.toUpperCase().replace(/\s+/g, "");
  if (!up.startsWith("VIBHA")) return t;
  const body = up.slice(5).replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  if (body.length !== 12) return t;
  return `VIBHA-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}

/**
 * What someone put in the "Certificate number" box: the number in any spacing
 * or case, the whole link, or the two lines printed on the certificate. Null
 * when it cannot be a certificate number. Never looks anything up.
 */
export function certificateIdFrom(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let t = decoded(raw.slice(0, 500)).trim();
  const link = /\/verify(?:\/|\s)+([\s\S]*)$/i.exec(t);
  if (link) t = link[1];
  t = t.replace(/[?#][\s\S]*$/, "").replace(/[\s/]+$/, "");
  if (t.includes("/")) t = t.slice(t.lastIndexOf("/") + 1);
  t = t.replace(/\s+/g, "").replace(/[\u2010-\u2015\u2212]/g, "-");
  // The three printed groups without the word in front.
  const bare = t.replace(/-/g, "");
  if (/^[0-9a-z]{12}$/i.test(bare) && !/^vibha/i.test(bare)) t = `VIBHA${bare}`;
  const id = normaliseCertificateId(t);
  return STUDIO_ID_RE.test(id) || /^[0-9a-f]{32,64}$/.test(id) ? id : null;
}

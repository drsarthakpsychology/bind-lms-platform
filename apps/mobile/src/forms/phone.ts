/** Country codes for the phone question. India first; "" is "another country": the person types the code themselves. */
export const PHONE_CODES: ReadonlyArray<{ code: string; name: string }> = [
  { code: "91", name: "India" },
  { code: "977", name: "Nepal" },
  { code: "880", name: "Bangladesh" },
  { code: "94", name: "Sri Lanka" },
  { code: "975", name: "Bhutan" },
  { code: "971", name: "UAE" },
  { code: "966", name: "Saudi Arabia" },
  { code: "974", name: "Qatar" },
  { code: "965", name: "Kuwait" },
  { code: "968", name: "Oman" },
  { code: "973", name: "Bahrain" },
  { code: "65", name: "Singapore" },
  { code: "60", name: "Malaysia" },
  { code: "1", name: "USA and Canada" },
  { code: "44", name: "UK" },
  { code: "61", name: "Australia" },
  { code: "64", name: "New Zealand" },
  { code: "49", name: "Germany" },
  { code: "33", name: "France" },
  { code: "353", name: "Ireland" },
  { code: "27", name: "South Africa" },
  { code: "254", name: "Kenya" },
];

/** "+91 98765 43210" as its code and number. A number with no code reads as Indian; an unknown code stays whole. */
export function splitPhone(value: string): { code: string; number: string } {
  const v = value.trim();
  if (!v.startsWith("+")) return { code: "91", number: v };
  const m = PHONE_CODES.map((c) => c.code)
    .sort((a, b) => b.length - a.length)
    .find((c) => v.slice(1).startsWith(c));
  return m ? { code: m, number: v.slice(1 + m.length).trim() } : { code: "", number: v };
}

/** The one stored shape: "+91 9876543210". The 0 people put before a mobile number goes. Empty stays empty. */
export function joinPhone(code: string, number: string): string {
  const n = number.trim();
  if (!n) return "";
  if (!code || n.startsWith("+")) return n;
  return `+${code} ${n.replace(/^0+(?=\d)/, "")}`;
}

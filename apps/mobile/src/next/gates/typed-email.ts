/** The email typed on Log in stands on "Forgot your password?" too. Only in memory, never in an address or on the phone. */
let last = "";
export const typedEmail = { get: (): string => last, set: (t: string): void => void (last = t.trim()) };

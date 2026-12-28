/**
 * Sign-in tries per minute, for the website and the app together. Counted per
 * email and network first; only a try that passes counts for the email alone,
 * over all networks, with a higher limit.
 */
export const SIGN_IN_PER_NETWORK = 10;
export const SIGN_IN_PER_EMAIL = 40;

/** The address is lower-cased: the sign-in does not tell capitals apart, so neither does the count. */
export const pairKey = (email: string, ip: string) => `login:${email.toLowerCase()}:${ip}`;
export const emailKey = (email: string) => `login:${email.toLowerCase()}`;

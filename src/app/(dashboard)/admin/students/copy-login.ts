import { toast } from "sonner";
import { resetCredentialAction } from "./bulk-import";
import { loginDetailsText } from "./login-text";

/** A fresh login link with the address, ready to paste into WhatsApp. Where the browser does not copy, it is shown. True when copied. */
export async function copyLoginDetails(name: string, email: string): Promise<boolean> {
  const r = await resetCredentialAction(email).catch(() => null);
  if (!r?.setupUrl) {
    toast.error(r?.error ?? "No login link was made. Check your internet, then try again.");
    return false;
  }
  const text = loginDetailsText(name, email, r.setupUrl, window.location.origin);
  const copied = await navigator.clipboard.writeText(text).then(() => true, () => false);
  if (copied) toast.success(`Login details${name ? ` for ${name}` : ""} copied. Paste them into WhatsApp.`);
  else toast(text, { duration: 60_000 });
  return copied;
}

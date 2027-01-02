import { whatsapp } from "@/admin/format";
import { openLink } from "@/lib/open";

const go = (url: string, fail: string) => void openLink(url, fail);
/** Two numbers in one field: the first. "079/26301234" is one number, so both sides need eight digits. */
export function oneNumber(text: string): string {
  const parts = text.split(/[/,;|]/).map((x) => x.trim()).filter(Boolean);
  return parts.length > 1 && parts.every((x) => x.replace(/\D/g, "").length >= 8) ? parts[0]! : text;
}
export const call = (mobile: string): void => go(`tel:${oneNumber(mobile).replace(/[^\d+]/g, "")}`, "This phone cannot call.");
export const write = (mobile: string, text = ""): void => go(`${whatsapp(oneNumber(mobile))}${text ? `?text=${encodeURIComponent(text)}` : ""}`, "WhatsApp did not open.");
export const mail = (email: string): void => go(`mailto:${email}`, "No email app is set up on this phone.");
export const web = (url: string): void => go(url, "The page did not open.");

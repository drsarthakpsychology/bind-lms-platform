import { whatsapp } from "@/admin/format";
import { openLink } from "@/lib/open";

const go = (url: string, fail: string) => void openLink(url, fail);
export const call = (mobile: string): void => go(`tel:${mobile.replace(/[^\d+]/g, "")}`, "This phone cannot call.");
export const write = (mobile: string, text = ""): void => go(`${whatsapp(mobile)}${text ? `?text=${encodeURIComponent(text)}` : ""}`, "WhatsApp did not open.");
export const mail = (email: string): void => go(`mailto:${email}`, "No email app is set up on this phone.");
export const web = (url: string): void => go(url, "The page did not open.");

import { Linking } from "react-native";

import { config } from "./config";
import { toast } from "./toast";

/**
 * Open a link in another app (browser, WhatsApp, mail, phone). Linking.openURL
 * rejects when no app on the phone takes the link (no mail app, a tablet with
 * no phone); `void Linking.openURL()` swallowed that, so the tap did nothing.
 */
export async function openLink(url: string, fail?: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    toast.show(fail ?? (/^mailto:/i.test(url) ? "No email app on this phone opens this." : /^tel:/i.test(url) ? "This phone cannot make calls." : "Could not open the link on this phone."));
    return false;
  }
}

/** Open a website page (a path such as "/study/notes", or a full address). */
export function openWebsite(path = "/dashboard"): void {
  const url = /^https?:\/\//.test(path) ? path : `${config.site}${path.startsWith("/") ? path : `/${path}`}`;
  void openLink(url);
}

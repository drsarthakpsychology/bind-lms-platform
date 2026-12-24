/**
 * Open a private file that needs a trip to the server first.
 *
 * iPhone browsers block a new tab that opens after a wait, without a word. So
 * the empty tab opens on the tap itself and gets its address when it is known.
 * Call it straight from the tap, before any other await. If the phone allows
 * no new tab at all, the file opens in this one.
 */
export async function openFile(address: () => Promise<string | null>): Promise<boolean> {
  const tab = window.open("", "_blank");
  let url: string | null = null;
  try {
    url = await address();
  } finally {
    if (!url) tab?.close();
  }
  if (!url) return false;
  if (tab) {
    tab.opener = null;
    tab.location.href = url;
  } else window.location.assign(url);
  return true;
}

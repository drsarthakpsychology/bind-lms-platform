#!/usr/bin/env node
/**
 * Tells Bing (and the other IndexNow search engines) that public pages changed.
 * Google does not use IndexNow; it reads the sitemap.
 *
 *   node scripts/indexnow.mjs          shows what would be sent, sends nothing
 *   node scripts/indexnow.mjs --send   sends it (run once, after a deploy that changed public pages)
 *
 * The key is not a secret: IndexNow requires it to be readable at
 * https://vibhapsychology.com/<key>.txt, which only proves we own the site.
 */
const ORIGIN = "https://vibhapsychology.com";
const KEY = "603adeb0bb9098e88d9658c98e2b9084";
const keyLocation = `${ORIGIN}/${KEY}.txt`;

const sitemap = await fetch(`${ORIGIN}/sitemap.xml`);
if (!sitemap.ok) throw new Error(`The sitemap answered ${sitemap.status}`);
const urlList = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u.startsWith(`${ORIGIN}/`));
console.log(`${urlList.length} pages in the live sitemap`);

if (!process.argv.includes("--send")) {
  console.log(urlList.join("\n"));
  console.log("Nothing sent. Add --send to send.");
} else {
  const key = await fetch(keyLocation);
  if (!key.ok || (await key.text()).trim() !== KEY) throw new Error("The key file is not live yet. Deploy first.");
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: "vibhapsychology.com", key: KEY, keyLocation, urlList }),
  });
  console.log(`IndexNow answered ${res.status} (200 or 202 means accepted)`);
  if (!res.ok) process.exitCode = 1;
}

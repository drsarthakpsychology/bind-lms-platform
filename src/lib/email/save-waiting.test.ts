import { expect, it } from "vitest";
import { fakeDb } from "@/lib/certificates/fake-db";
import { saveWaitingEmail } from "./save-waiting";

it("saves a corrected link, and never the same email twice", async () => {
  const db = fakeDb({ email_sends: [] });
  const e = (url: string) => ({ recipient: "a@x.co", name: "A", subject: "Class link", templateId: "notification", text: `Join ${url}\n\nOpen it on VIBHA: https://v.co/notifications/${Math.random().toString(36).slice(2)}`, html: null, sentBy: null });
  for (const u of ["https://zoom.us/j/1", "https://zoom.us/j/1", "https://zoom.us/j/2"]) expect(await saveWaitingEmail(db as never, e(u))).toBe(true);
  expect(db.tables.email_sends.map((r) => /j\/(\d)/.exec(String(r.body_text))![1])).toEqual(["1", "2"]);
});

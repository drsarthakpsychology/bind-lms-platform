/** What the student and the admin hear about something sent before the app was closed. */
jest.mock("@/auth", () => ({ api: { serverNow: () => Date.now() }, onSignedOut: () => () => undefined, beforeSignOut: () => undefined, session: { hasTokens: () => true, store: { get: () => ({ phase: "ready", me: { id: "u1" } }), subscribe: () => () => undefined } }, useSession: () => null }));
import { noteUnsure } from "@/api/resend";
import { prefs } from "@/lib/storage";
import { toastStore } from "@/lib/toast";
import { whatWas } from "@/next/frame/late-no";
import { draftKept } from "@/next/messages/act";

const tick = () => new Promise((r) => setTimeout(r, 20));
it("a case: look before you do it again", () => {
  noteUnsure([{ method: "POST", path: "/casebook/c1/done", body: {} }]);
  expect(toastStore.get().text).toContain("Look in the Casebook before you do it again");
});
it("a message that may not have gone is offered again, and never takes the place of the one he is writing", async () => {
  await prefs.remove("vibha.next.message");
  await prefs.remove("vibha.next.message.too");
  draftKept.write({ title: "Mine", text: "Half written" });
  noteUnsure([{ method: "POST", path: "/admin/messages", body: { to: "everyone", title: "Hall", body: "Room 4 today" } }]);
  await tick();
  expect(toastStore.get().text).toContain("Look under Sent");
  expect((await draftKept.read())?.title).toBe("Mine");
  await prefs.remove("vibha.next.message");
  await tick();
  const kept = await draftKept.read();
  expect(kept).toMatchObject({ title: "Hall", text: "Room 4 today" });
  expect(kept?.to).toBeUndefined();
  await draftKept.took(kept!);
  expect(await draftKept.read()).toBeNull();
});
it("everything has words", () => {
  for (const path of ["/play/cases/mark", "/notifications/read-all", "/something/new"]) expect(whatWas({ method: "POST", path }).look).toBeTruthy();
});

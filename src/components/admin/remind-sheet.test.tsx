// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RemindSheet, nameLine, textToHtml, type RemindNotify, type RemindPerson } from "./remind-sheet";

const audience: RemindPerson[] = [
  { id: "3", name: "Meera" },
  { id: "1", name: "Asha" },
  { id: "2", name: "Dev" },
  { id: "4", name: null },
];

function setup(notify = vi.fn<RemindNotify>(async () => ({ error: null, created: 4, emailed: 0, emailFailed: 0 })), list = audience) {
  const onOpenChange = vi.fn();
  const ui = (people: RemindPerson[]) => <RemindSheet open onOpenChange={onOpenChange} who="have not chosen OPD days" audience={people} defaultTitle="Choose your OPD days" defaultText={"Please choose today.\n\nThank you."} notify={notify} />;
  const view = render(ui(list));
  return { notify, onOpenChange, rerender: (people: RemindPerson[]) => view.rerender(ui(people)) };
}

describe("RemindSheet", () => {
  it("shows who will get it before anything is sent", () => {
    const { notify } = setup();
    expect(screen.getByText("To students who have not chosen OPD days.")).toBeTruthy();
    expect(screen.getByText("Goes to 4 students")).toBeTruthy();
    expect(screen.getByText("Asha, Dev, Meera and 1 more")).toBeTruthy();
    expect(screen.getAllByRole("checkbox", { name: /Asha|Dev|Meera|Student/, hidden: true })).toHaveLength(4);
    expect(notify).not.toHaveBeenCalled();
  });

  it("sends the edited words to the ticked students only, once", async () => {
    const { notify } = setup();
    fireEvent.click(screen.getByRole("checkbox", { name: "Dev", hidden: true }));
    fireEvent.change(screen.getByRole("textbox", { name: "Message" }), { target: { value: "Choose by 6 pm <today>." } });
    fireEvent.click(screen.getByRole("checkbox", { name: /Also email it/ }));
    const send = screen.getByRole("button", { name: "Send to 3 students" });
    await act(async () => {
      fireEvent.click(send);
      fireEvent.click(send);
    });
    expect(notify).toHaveBeenCalledTimes(1);
    expect(notify).toHaveBeenCalledWith({ userIds: ["1", "3", "4"], title: "Choose your OPD days", html: "<p>Choose by 6 pm &lt;today&gt;.</p>", alsoEmail: true });
    expect(await screen.findByText("Sent to 4 students.")).toBeTruthy();
    expect(screen.getByText("Emailed 0.")).toBeTruthy();
  });

  it("the list is frozen when the sheet opens: a refresh behind it cannot change who gets it", async () => {
    const { notify, rerender } = setup();
    rerender([{ id: "9", name: "Someone New" }]);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send to 4 students" })));
    expect(notify.mock.calls[0]![0].userIds).toEqual(["1", "2", "3", "4"]);
  });

  it("cannot send with no one ticked or an empty message", () => {
    setup(undefined, [{ id: "1", name: "Asha" }]);
    fireEvent.change(screen.getByRole("textbox", { name: "Message" }), { target: { value: "  " } });
    expect(screen.getByRole("button", { name: "Send to 1 student" })).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox", { name: "Message" }), { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Asha", hidden: true }));
    expect(screen.getByRole("button", { name: "Send to 0 students" })).toBeDisabled();
  });

  it("a failed send says so and keeps the draft", async () => {
    setup(vi.fn<RemindNotify>(async () => ({ error: "Only the Super Admin can send notifications.", created: 0, emailed: 0, emailFailed: 0 })));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send to 4 students" })));
    expect(screen.getByRole("alert").textContent).toBe("Only the Super Admin can send notifications.");
    expect((screen.getByRole("textbox", { name: "Message" }) as HTMLTextAreaElement).value).toContain("Please choose today.");
  });

  it("says when fewer got it than were asked for", async () => {
    setup(vi.fn<RemindNotify>(async () => ({ error: null, created: 3, emailed: 0, emailFailed: 0 })));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send to 4 students" })));
    expect(screen.getByText("Sent to 3 students.")).toBeTruthy();
    expect(screen.getByText(/1 did not get it/)).toBeTruthy();
  });

  it("turns typed text into safe paragraphs", () => {
    expect(textToHtml("One\ntwo\n\n\nThree & <b>")).toBe("<p>One<br>two</p><p>Three &amp; &lt;b&gt;</p>");
    expect(textToHtml("  \n ")).toBe("");
    expect(nameLine([{ id: "1", name: "A" }, { id: "2", name: null }])).toBe("A, Student");
  });
});

/** The form kit and the travel form (owner, 23 Dec 2026): one question at a time, only what applies, sent once. */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { TRAVEL_FIELDS, HELD_FIELDS } from "@/forms/travel";
import { KitForm, sayAnswer } from "@/forms/kit-form";
import { readAdminTravel, readMyTravel } from "@/clinic/travel";
import { render } from "./utils";

const press = (id: string) => fireEvent.press(screen.getByTestId(id));

describe("KitForm", () => {
  it("asks one thing at a time, skips what does not apply, and sends once", async () => {
    // Never answers: the second press comes while the first is still on its way.
    const onSend = jest.fn(() => new Promise<{ ok: true }>(() => undefined));
    await render(<KitForm fields={TRAVEL_FIELDS} initial={{ guests: "0" }} onSend={onSend} testID="f" />);
    await press("f-next");
    expect(screen.getByText("Pick Yes or No.")).toBeTruthy();
    // A tap on one answer goes on by itself; the partner is not asked.
    await press("f-with-No");
    await waitFor(() => expect(screen.getByTestId("f-guests-more")).toBeTruthy());
    expect(screen.queryByTestId("f-partner")).toBeNull();
    await press("f-guests-more");
    await press("f-next");
    await fireEvent.changeText(screen.getByTestId("f-note"), "Late train");
    await press("f-next");
    expect(screen.getByText("Check your answers")).toBeTruthy();
    expect(onSend).not.toHaveBeenCalled();
    await press("f-next");
    await press("f-next");
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend).toHaveBeenCalledWith({ with: "No", guests: "1", note: "Late train" });
  });

  it("a time is hour, minutes, am or pm", async () => {
    const onSend = jest.fn(async () => ({ ok: true as const }));
    await render(<KitForm fields={[HELD_FIELDS[1]!]} onSend={onSend} testID="t" />);
    await fireEvent.changeText(screen.getByTestId("t-new_time-hour"), "12");
    await fireEvent.changeText(screen.getByTestId("t-new_time-min"), "15");
    await press("t-new_time-half");
    await press("t-next");
    expect(onSend).toHaveBeenCalledWith({ new_time: "12:15" });
    expect([sayAnswer({ type: "time" }, "00:05"), sayAnswer({ type: "date" }, "2027-01-05")]).toEqual(["12:05 am", "5 January 2027"]);
  });

  it("a wrong or empty server answer never breaks the lists", () => {
    expect(readMyTravel(null)).toEqual({ ready: true, today: "", days: [], items: [], linked: [], last: null, partners: {} });
    expect(readAdminTravel({ items: [{ person: null }] }).items[0]!.match).toEqual([]);
  });
});

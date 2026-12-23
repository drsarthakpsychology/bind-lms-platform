/** The form kit and the travel form (owner, 23 Dec 2026): one question at a time, only what applies, sent once. */
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { TRAVEL_FIELDS, HELD_FIELDS } from "@/forms/travel";
import { KitForm, sayAnswer } from "@/forms/kit-form";
import { readAdminTravel, readMyTravel } from "@/clinic/travel";
import { render } from "./utils";

const press = (id: string) => fireEvent.press(screen.getByTestId(id));

describe("KitForm", () => {
  it("asks one thing at a time, skips what does not apply, and sends once", async () => {
    const onSend = jest.fn(async () => ({ ok: true as const }));
    render(<KitForm fields={TRAVEL_FIELDS} initial={{ guests: "0" }} onSend={onSend} testID="f" />);
    press("f-next");
    expect(screen.getByText("Pick Yes or No.")).toBeTruthy();
    // A tap on one answer goes on by itself; the partner is not asked.
    press("f-with-No");
    await waitFor(() => expect(screen.getByTestId("f-guests-more")).toBeTruthy());
    expect(screen.queryByTestId("f-partner")).toBeNull();
    press("f-guests-more");
    press("f-next");
    fireEvent.changeText(screen.getByTestId("f-note"), "Late train");
    press("f-next");
    expect(screen.getByText("Check your answers")).toBeTruthy();
    expect(onSend).not.toHaveBeenCalled();
    await act(async () => {
      press("f-next");
      press("f-next");
    });
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend).toHaveBeenCalledWith({ with: "No", guests: "1", note: "Late train" });
  });

  it("a time is hour, minutes, am or pm", async () => {
    const onSend = jest.fn(async () => ({ ok: true as const }));
    render(<KitForm fields={[HELD_FIELDS[1]]} onSend={onSend} testID="t" />);
    fireEvent.changeText(screen.getByTestId("t-new_time-hour"), "12");
    fireEvent.changeText(screen.getByTestId("t-new_time-min"), "15");
    press("t-new_time-half");
    await act(async () => press("t-next"));
    expect(onSend).toHaveBeenCalledWith({ new_time: "12:15" });
    expect([sayAnswer({ type: "time" }, "00:05"), sayAnswer({ type: "date" }, "2027-01-05")]).toEqual(["12:05 am", "5 January 2027"]);
  });

  it("a wrong or empty server answer never breaks the lists", () => {
    expect(readMyTravel(null)).toEqual({ ready: true, today: "", days: [], items: [] });
    expect(readAdminTravel({ items: [{ person: null }] }).items[0].match).toEqual([]);
  });
});

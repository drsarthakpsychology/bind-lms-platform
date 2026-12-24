import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

import { go } from "@/api/prefetch";
import { readMyTravel } from "@/clinic/travel";
import { OpdDayCard, opdDayData, PdfHowTo } from "@/clinic/opd-day-card";
import { opdPage } from "@/clinic/safe";
import { todayItems, type DueItem } from "@/screens/home/assignments-block";
import { render } from "./utils";

/** The OPD day card: one day, one button for the moment, the steps to Present (the website's rules, src/lib/clinic/opd-day.ts). */
jest.mock("@/api/prefetch", () => ({ ...jest.requireActual("@/api/prefetch"), go: jest.fn() }));

const T = "2027-01-05";
const visit = (over: object) => ({ assignmentId: "a1", date: T, batch: "morning", start: "11:00", end: "14:00", state: "today", log: null, teamMateNames: ["Asha K", "Ravi S"], travelsWith: ["Asha K"], ...over });
const card = (over: object, minute = 12 * 60) => opdDayData(opdPage({ quota: { total: 8, done: 2 }, visits: [visit(over)] }).visits, T, minute);
const press = () => fireEvent.press(screen.getByTestId("opd-day-act"));

describe("the OPD day card", () => {
  beforeEach(() => (go as jest.Mock).mockClear());

  it("before the day: who comes, who I travel with, and I can't come on that day", async () => {
    await render(<OpdDayCard d={card({ date: "2027-01-08", state: "upcoming" })!} href="/clinic/opd" />);
    expect(screen.getByText("You travel with Asha K")).toBeTruthy();
    expect(screen.getByText("Also Ravi")).toBeTruthy();
    expect(screen.queryByTestId("opd-day-steps")).toBeNull();
    await press();
    expect(go).toHaveBeenCalledWith("/clinic/leave?day=2027-01-08");
  });
  it("on the way: Running late", async () => {
    await render(<OpdDayCard d={card({}, 10 * 60)!} />);
    expect(screen.getByText("Running late")).toBeTruthy();
    await press();
    expect(go).toHaveBeenCalledWith("/clinic/travel?late=1");
  });
  it("then the cases, on the right day; sent, it waits with nothing to press", async () => {
    const v = await render(<OpdDayCard d={card({})!} />);
    expect(screen.getByText("Send cases and ask for attendance")).toBeTruthy();
    await press();
    expect(go).toHaveBeenCalledWith("/clinic/papers?day=a1");
    await v.unmount();
    await render(<OpdDayCard d={card({ sent: true })!} />);
    expect(screen.queryByTestId("opd-day-act")).toBeNull();
    expect(screen.getByLabelText("Waiting for approval, now")).toBeTruthy();
  });
  it("sent back says why; a day nobody marked is still asked for", async () => {
    await render(<OpdDayCard d={card({ back: true, backNote: "Page 2 is not clear" })!} />);
    expect(screen.getByText("The admin says: Page 2 is not clear")).toBeTruthy();
    expect(screen.getByText("Send again")).toBeTruthy();
    expect(card({ date: "2027-01-02", state: "due", notMarked: true })?.moment).toBe("send");
    expect(card({ date: "2027-01-04", state: "absent" })).toBeNull();
  });
  it("how to make a PDF stays closed until it is wanted", async () => {
    await render(<PdfHowTo ios />);
    expect(screen.queryByText(/Files app/)).toBeNull();
    await fireEvent.press(screen.getByTestId("pdf-how"));
    expect(screen.getByText(/Files app/)).toBeTruthy();
  });
});

it("travel: last time's answers and the days we come together are read, an older server has neither", () => {
  const r = readMyTravel({ ready: true, today: T, last: { date: "2026-12-29", guests: 1, filled: true }, partners: { [T]: ["Asha K", 4] } });
  expect(r.last?.guests).toBe(1);
  expect(r.partners).toEqual({ [T]: ["Asha K"] });
});

it("Today shows two assignments to do and the newest mark", () => {
  const x = (id: string, group: DueItem["group"], closed = false) => ({ id, group, closed }) as DueItem;
  const r = todayItems([x("shut", "todo", true), x("a", "todo"), x("b", "todo"), x("s", "sent"), x("m1", "checked"), x("m2", "checked")]);
  expect(r.shown.map((i) => i.id)).toEqual(["a", "b", "m1"]);
  expect(r.more).toBe(3);
});

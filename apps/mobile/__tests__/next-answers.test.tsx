/** Small decisions of the owner in the new app: two rows of case blocks, the daily case once, OPD explained once. */
import { act, screen } from "@testing-library/react-native";
import * as React from "react";

import { prefs } from "@/lib/storage";
import { pickNext } from "@/next/api/practise";
import { forgetTold, OPD_MEANS, WhatIsOpd } from "@/next/clinic/what-is-opd";
import { hoursWords, momentWords, rangeWords, timeWords } from "@/lib/times";
import { Blocks, Room } from "@/next/kit";
import { render } from "./utils";

jest.mock("expo-router", () => ({
  ...jest.requireActual("expo-router"),
  useFocusEffect: (fn: () => void | (() => void)) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const R = require("react") as typeof React;
    R.useEffect(() => fn(), [fn]);
  },
}));

const place = (id: string, state: string | null = null) => ({ id, state }) as unknown as Parameters<typeof pickNext>[0][number];

test("times are written one way", () => {
  expect([timeWords("19:00"), timeWords("19:30"), rangeWords("17:00", "19:00"), hoursWords("08:00", "17:00"), momentWords("2027-01-05T10:45:00Z")]).toEqual(["7 pm", "7:30 pm", "5 to 7 pm", "from 8 am", "4:15 pm"]);
});

test("today's patient is the blue card until it is done, also when another game was left half way", () => {
  expect(pickNext([place("daily"), place("clues", "Half way")])?.id).toBe("daily");
  expect(pickNext([place("daily", "Done today"), place("clues", "Half way")])?.id).toBe("clues");
  expect(pickNext([place("daily", "Done today"), place("clues", "Done today")])?.id).toBe("clues");
});

test("seven cases stand in two rows on a phone, and one on a tablet", async () => {
  const rows = () => screen.getByTestId("cases").children.length;
  await render(
    <Room width={330}>
      <Blocks of={7} done={2} testID="cases" />
    </Room>,
  );
  expect(rows()).toBe(2);
  await screen.unmount();
  await render(
    <Room width={700}>
      <Blocks of={7} done={2} testID="cases" />
    </Room>,
  );
  expect(rows()).toBe(1);
});

test("OPD is explained on the first OPD page only", async () => {
  jest.spyOn(prefs, "get").mockResolvedValue(null as never);
  const kept = jest.spyOn(prefs, "set").mockResolvedValue(undefined as never);
  forgetTold();
  await render(<WhatIsOpd />);
  await act(async () => undefined);
  expect(screen.getByText(OPD_MEANS)).toBeTruthy();
  expect(kept).toHaveBeenCalled();
  await screen.unmount();
  await render(<WhatIsOpd />);
  await act(async () => undefined);
  expect(screen.queryByText(OPD_MEANS)).toBeNull();
});

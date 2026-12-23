/** The level check at the end of a section keeps its answers, and drops one whose options were edited. */
import { act, cleanup, fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

import type { SectionContent } from "@/api/contract";
import * as fx from "@/api/mock/fixtures";
import { api, session } from "@/auth";
import { clearAccountKeys } from "@/lib/sign-out-clean";
import { ReaderBody } from "@/screens/study/reader";
import { render } from "./utils";

const mcq = [
  { q: "First one", options: ["red", "green", "blue"], answer: 1 },
  { q: "Second one", options: ["red", "green", "blue"], answer: 1 },
];
beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => clearAccountKeys());

const show = async (items: typeof mcq) => {
  const base = await api.get<SectionContent>(`/study/modules/m02/sections/${fx.moduleDetail("m02")!.sections[0]!.id}`);
  await render(<ReaderBody s={{ ...base, viva: [], mcq: items, section: { ...base.section, levelCheck: "starting" } } as SectionContent} part={99} finished />);
  await act(async () => void (await new Promise((r) => setTimeout(r, 30))));
};
const kill = async () => {
  await act(async () => void (await new Promise((r) => setTimeout(r, 30))));
  await cleanup();
};

it("comes back with the answer, and without it once the options were edited", async () => {
  await show(mcq);
  await fireEvent.press(screen.getAllByRole("radio")[0]!);
  await kill();
  await show(mcq);
  await screen.findByTestId("practice-back-again");
  await kill();
  await show([{ ...mcq[0]!, options: ["green", "red", "blue"] }, mcq[1]!]);
  expect(screen.queryByTestId("practice-back-again")).toBeNull();
});

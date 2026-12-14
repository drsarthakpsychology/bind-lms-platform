/**
 * The Paste button on a link task follows the phone's clipboard module
 * (expo-clipboard, native name "ExpoClipboard"): shown when the build has it,
 * hidden on an older build without it (the field's own paste still works).
 */
import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

import { lectureDetail, taskFixture } from "@/api/mock/fixtures";
import { AssignmentPart } from "@/lecture/assignment";
import { clipboard, setClipboardForTest } from "@/lecture/handin-ui";
import { render } from "./utils";

const POST = "https://www.linkedin.com/feed/update/urn:li:activity:7273727372737273727";
const native = { present: true };
const asked: string[] = [];

jest.mock("expo", () => ({
  ...jest.requireActual("expo"),
  requireOptionalNativeModule: (name: string) => {
    asked.push(name);
    return native.present && name === "ExpoClipboard" ? { getStringAsync: async () => ` ${POST} ` } : null;
  },
}));

beforeEach(() => {
  setClipboardForTest(undefined);
  asked.length = 0;
});
afterAll(() => setClipboardForTest(undefined));

const lecture = () => ({ ...lectureDetail("l7")!, assignment: taskFixture("linkedin", "not_done") });

describe("paste from the clipboard", () => {
  it("shows Paste when the build has the clipboard module, and pastes the link", async () => {
    native.present = true;
    await render(<AssignmentPart lecture={lecture()} />);
    expect(asked).toContain("ExpoClipboard");
    await fireEvent.press(screen.getByTestId("task-paste"));
    expect(screen.getByTestId("task-link-field").props.value).toBe(POST);
    expect(screen.getByText("Ready to send.")).toBeTruthy();
  });

  it("an older build without the module: no Paste button, nothing breaks", async () => {
    native.present = false;
    expect(clipboard()).toBeNull();
    await render(<AssignmentPart lecture={lecture()} />);
    expect(screen.queryByTestId("task-paste")).toBeNull();
    expect(screen.getByTestId("task-link-field")).toBeTruthy();
  });
});

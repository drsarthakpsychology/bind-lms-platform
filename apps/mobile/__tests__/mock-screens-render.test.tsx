import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { InvestigateScreen } from "@/practise/cases/investigate";
import { render } from "./utils";

jest.setTimeout(20_000);
beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  mock.reset();
  (useLocalSearchParams as jest.Mock).mockReturnValue({});
});

describe("sample screens draw in mock mode", () => {
  it("Investigate any case: the list, then the first stage of a sample case", async () => {
    await render(<InvestigateScreen />);
    await waitFor(() => expect(screen.getByTestId("investigate-picker")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("investigate-sample-low-mood"));
    await waitFor(() => expect(screen.getByTestId("case-workup")).toBeTruthy(), { timeout: 8000 });
    expect(screen.getByTestId("workup-next")).toBeTruthy();
  });
});

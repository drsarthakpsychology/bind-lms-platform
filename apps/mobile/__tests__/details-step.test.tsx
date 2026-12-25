/** The first details in the app: the website's questions and checks, over the app until sent. */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { usePathname } from "expo-router";
import * as React from "react";

import type { Me } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { api, session } from "@/auth";
import { DetailsStep, useDetailsStep } from "@/details/step";
import { render } from "./utils";

const path = usePathname as jest.Mock;
const me = { id: "u1", role: "student", name: "Asha Rao", detailsAsk: true } as unknown as Me;
const values = { full_name: "Asha Rao", phone: "9876543210", city: "", state: "", country: "India", qualification: "", institution: "", occupation: "" };
const Host = ({ who = me }: { who?: Me }) => (useDetailsStep(true, who) ? <DetailsStep me={who} /> : null);
const press = (id: string) => fireEvent.press(screen.getByTestId(id));

let post: jest.SpyInstance;
beforeEach(() => {
  path.mockReturnValue("/home");
  jest.spyOn(api, "get").mockResolvedValue({ v: 1, needed: true, values } as never);
  post = jest.spyOn(api, "post").mockResolvedValue({ ok: true } as never);
  jest.spyOn(session, "refreshMe").mockResolvedValue(null);
});
afterEach(() => jest.restoreAllMocks());

async function fill() {
  await screen.findByTestId("details-state");
  await press("details-state");
  await press("details-state-Gujarat");
  await press("details-next");
  await fireEvent.changeText(screen.getByTestId("details-city"), "Ahmedabad");
  await press("details-qualification");
  await press("details-qualification-Bachelor's degree");
  await press("details-next");
  await fireEvent.changeText(screen.getByTestId("details-institution"), "LD Arts College");
  await press("details-next");
  await press("details-occupation-Student");
  await waitFor(() => expect(screen.getByTestId("details-confirm-I have checked these details and they are correct.")).toBeTruthy());
}

describe("the first details in the app", () => {
  it("asks what is missing, needs the tick, sends all eight, then goes", async () => {
    await render(<Host />);
    await fill();
    await press("details-next");
    expect(screen.getByText("Tick the box first.")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
    await press("details-confirm-I have checked these details and they are correct.");
    await press("details-next");
    await waitFor(() => expect(post).toHaveBeenCalledWith("/me/details", { ...values, city: "Ahmedabad", state: "Gujarat", qualification: "Bachelor's degree", institution: "LD Arts College", occupation: "Student", confirmed: true }));
  });

  it("a refusal goes to the question it is about", async () => {
    post.mockRejectedValue(new ApiFailure("bad_request", "Some details need fixing.", 400, { errors: { city: "Which city do you live in?" } }));
    await render(<Host />);
    await fill();
    await press("details-confirm-I have checked these details and they are correct.");
    await press("details-next");
    expect(await screen.findByText("Which city do you live in?")).toBeTruthy();
    expect(screen.getByTestId("details-city")).toBeTruthy();
  });

  it("not asked: nothing shows; never over marking attendance; an older server asks nobody", async () => {
    await render(<Host who={{ ...me, detailsAsk: undefined }} />);
    expect(screen.queryByTestId("details-step")).toBeNull();
    path.mockReturnValue("/clinic/scan");
    await render(<Host />);
    expect(screen.queryByTestId("details-step")).toBeNull();
  });
});

/** Somebody who asked to be called gave no email: he can call and write on WhatsApp, and nothing offers to mail them. */
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

let mockEmail = "";
let mockSuper = false;
const mockPerson = () => ({ v: 1, key: "k", name: "Riya Shah", email: mockEmail, phone: "+91 98765 43210", stage: "new", source: "call form", isStudent: false, isEnquiry: true, joined: false, cohorts: [], firstSeenAt: "2026-12-27T08:00:00Z", message: "Please call me. I want to join online.", facts: [], timeline: [], canWrite: true, paymentReady: true });
jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), api: { ...jest.requireActual("@/auth").api, get: jest.fn(async () => mockPerson()), post: jest.fn() } }));
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));
jest.mock("@/admin/role", () => ({ ...jest.requireActual("@/admin/role"), useAdminRole: () => ({ role: mockSuper ? "super" : "view" }) }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/admin/enquiry/k", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({ id: "k" }) }));

import { queryClient } from "@/api/queries";
import { api } from "@/auth";
import { ApiFailure } from "@/api/errors";
import { router } from "expo-router";
import { studentsApi } from "@/next/api/students";
import { liveStudents } from "@/next/api/students-live";
import { AboveHost } from "@/next/kit";
import EnquiryPage from "@/next/students/enquiry";

const show = async () => {
  // Read the way the app reads the server's answer.
  queryClient.setQueryData(["admin", "person4", "next", "k"], await liveStudents.enquiry("k"));
  const r = await render(
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        <EnquiryPage />
        <AboveHost />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
  return r;
};
afterEach(() => queryClient.clear());

it("without an email: Call and WhatsApp, and the words No email", async () => {
  mockEmail = "";
  const r = await show();
  expect(r.getAllByText("Riya Shah").length).toBeGreaterThan(0);
  expect(r.getByText("Call")).toBeTruthy();
  expect(r.getAllByText("WhatsApp").length).toBeGreaterThan(0);
  expect(r.getByText("No email")).toBeTruthy();
  expect(r.getByText("No email. Ask for it first")).toBeTruthy();
  expect(r.queryByText("Email")).toBeTruthy(); // only the label of the line above
});

it("with an email the button is there", async () => {
  mockEmail = "riya@example.com";
  const r = await show();
  expect(r.queryByText("No email")).toBeNull();
  expect(r.getByText("riya@example.com")).toBeTruthy();
});

describe("a full admin adds the email", () => {
  const type = async () => {
    mockEmail = "";
    mockSuper = true;
    const r = await show();
    await act(async () => void fireEvent.press(r.getByTestId("enquiry-email")));
    await act(async () => void fireEvent.changeText(r.getByTestId("email-field"), "riya@example.com"));
    await act(async () => void fireEvent.press(r.getByTestId("email-save")));
    return r;
  };
  // The page asks the invented people in a test; here it must go to the server.
  beforeEach(() => void jest.spyOn(studentsApi, "addEmail").mockImplementation(liveStudents.addEmail));
  afterEach(() => {
    mockSuper = false;
    jest.restoreAllMocks();
  });

  it("and goes on as that person", async () => {
    (api.post as jest.Mock).mockResolvedValueOnce({ saved: true, key: "k2" });
    await type();
    expect(api.post).toHaveBeenCalledWith("/admin/people/k/add-email", { email: "riya@example.com" });
    await waitFor(() => expect([...(router.replace as jest.Mock).mock.calls, ...(router.dismissTo as jest.Mock).mock.calls]).toEqual([["/admin/enquiry/k2"]]));
  });

  it("another person has it: the sentence, and a way to open that person", async () => {
    (api.post as jest.Mock).mockRejectedValueOnce(new ApiFailure("conflict", "Another person already has this email.", 409, { openKey: "o1" }));
    const r = await type();
    await waitFor(() => expect(r.getByText("Another person already has this email.")).toBeTruthy());
    await act(async () => void fireEvent.press(r.getByTestId("email-open")));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/admin/enquiry/o1", expect.anything()));
  });
});

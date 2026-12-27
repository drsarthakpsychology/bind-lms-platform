// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

const sendCampaignEmail = vi.fn();
const sendTestCampaignEmail = vi.fn();
vi.mock("./actions", () => ({
  sendCampaignEmail: (...a: unknown[]) => sendCampaignEmail(...a),
  sendTestCampaignEmail: (...a: unknown[]) => sendTestCampaignEmail(...a),
  loadRecipientData: async () => ({ courses: [], cohorts: [], students: [{ id: "b", email: "b@example.com" }], enrolledByCourse: {}, membersByCohort: {} }),
}));
vi.mock("@/components/admin/rich-editor", () => ({
  RichEditor: ({ initialHtml, onChange }: { initialHtml?: string; onChange: (h: string) => void }) => (
    <div>
      Formatted editor
      <input aria-label="Rich" defaultValue={initialHtml} onChange={(e) => onChange(e.target.value)} />
    </div>
  ),
}));
vi.mock("../forms/email-actions", () => ({ sendDesignedTest: vi.fn() }));

import { ComposeTab } from "./compose-tab";

/** The stored draft is read just after the page is ready. */
const ready = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));

beforeEach(() => {
  window.localStorage.clear();
  sendCampaignEmail.mockReset();
  sendCampaignEmail.mockResolvedValue({ error: null, sent: 1, failed: 0, results: [] });
  sendTestCampaignEmail.mockReset();
  sendTestCampaignEmail.mockResolvedValue({ error: null, ok: true, detail: "Sent to owner@example.com." });
});

describe("ComposeTab", () => {
  const compose = (to?: string) => <ComposeTab viewerId="a1" v2 adminEmail="owner@example.com" templates={[]} initialTo={to ? [to] : []} />;
  const subject = () => screen.getByLabelText("Subject");
  it("an email is still there after leaving, never in an email to someone else, and gone once sent", async () => {
    const first = render(compose("a@example.com"));
    await ready();
    fireEvent.change(subject(), { target: { value: "Your leave" } });
    fireEvent.change(screen.getByLabelText("Rich"), { target: { value: "<p>Dear Asha</p>" } });
    // The same page, opened for another person: an empty email, to that person.
    first.rerender(compose("b@example.com"));
    await ready();
    expect(subject()).toHaveValue("");
    expect(screen.getByLabelText("Rich")).toHaveValue("");
    first.rerender(compose());
    await ready();
    expect(subject()).toHaveValue("");
    first.unmount();

    const again = render(compose("a@example.com"));
    await ready();
    expect(subject()).toHaveValue("Your leave");
    expect(screen.getByLabelText("Rich")).toHaveValue("<p>Dear Asha</p>");
    const send = async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send to 1" }));
      await act(async () => fireEvent.click(await screen.findByRole("button", { name: "Send to 1 recipient" })));
    };
    sendCampaignEmail.mockResolvedValueOnce({ error: "Not sent.", sent: 0, failed: 0, results: [] });
    await send();
    expect(window.localStorage.length).toBe(2);
    await send();
    expect(window.localStorage.length).toBe(0);
    again.unmount();
    render(compose("a@example.com"));
    await ready();
    expect(subject()).toHaveValue("");
  });

  it("words written after other people were ticked are offered to the first person, never put in the box", async () => {
    const first = render(compose("a@example.com"));
    await ready();
    fireEvent.change(subject(), { target: { value: "For both of you" } });
    fireEvent.click(await screen.findByRole("checkbox", { name: /b@example\.com/ }));
    first.unmount();
    render(compose("a@example.com"));
    await ready();
    expect(subject()).toHaveValue("");
    expect(screen.getByRole("region", { name: "Use the words you wrote for somebody else?" })).toHaveTextContent("Subject: For both of you");
    fireEvent.click(screen.getByRole("button", { name: "Use these words" }));
    expect(subject()).toHaveValue("For both of you");
  });

  it("when some emails failed the draft stays", async () => {
    const first = render(compose("a@example.com"));
    await ready();
    fireEvent.change(subject(), { target: { value: "Your leave" } });
    fireEvent.change(screen.getByLabelText("Rich"), { target: { value: "<p>Dear all</p>" } });
    sendCampaignEmail.mockResolvedValueOnce({ error: null, sent: 1, failed: 1, results: [] });
    fireEvent.click(screen.getByRole("button", { name: "Send to 1" }));
    await act(async () => fireEvent.click(await screen.findByRole("button", { name: "Send to 1 recipient" })));
    first.unmount();
    render(compose("a@example.com"));
    await ready();
    expect(subject()).toHaveValue("Your leave");
    expect(screen.getByLabelText("Rich")).toHaveValue("<p>Dear all</p>");
  });

  it("a plain text or designed email comes back in the way it was being written", async () => {
    const first = render(compose());
    await ready();
    fireEvent.click(screen.getByRole("radio", { name: "Plain text" }));
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Hi all" } });
    first.unmount();
    render(compose());
    await ready();
    expect(screen.getByLabelText("Message")).toHaveValue("Hi all");
  });

  it("has a clear Simple message | Designed email (HTML) switch, and sends the designed email cleaned", async () => {
    render(<ComposeTab viewerId="a1" v2 adminEmail="owner@example.com" templates={[]} initialTo={["aanya.rao@example.com"]} />);
    expect(screen.getByRole("radio", { name: "Simple message" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("Formatted editor")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "Designed email (HTML)" }));
    expect(screen.queryByText("Formatted editor")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Subject"), { target: { value: "Hi {{first_name}}" } });
    fireEvent.change(screen.getByLabelText("HTML"), { target: { value: `<p onclick="x()">Hello {{first_name}}</p><script>1</script>` } });
    expect(screen.getByText(/Taken out before sending: 1 script, 1 event handler/)).toBeInTheDocument();
    const frame = screen.getByTitle("Email preview");
    expect(frame.getAttribute("sandbox")).toBe("");
    expect(frame.getAttribute("srcdoc")).toContain("<p>Hello Aanya</p>");
    expect(screen.getByText("Hi Aanya")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Send test to me/ }));
    await waitFor(() => expect(sendTestCampaignEmail).toHaveBeenCalledTimes(1));
    expect(sendTestCampaignEmail.mock.calls[0][0]).toMatchObject({ sampleEmail: "aanya.rao@example.com", designed: { text: null } });

    fireEvent.click(screen.getByRole("button", { name: "Send to 1" }));
    expect(sendCampaignEmail).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Send to 1 recipient" }));
    await waitFor(() => expect(sendCampaignEmail).toHaveBeenCalledTimes(1));
    const arg = sendCampaignEmail.mock.calls[0][0] as { designed: { html: string }; recipientEmails: string[] };
    expect(arg.recipientEmails).toEqual(["aanya.rao@example.com"]);
    expect(arg.designed.html).toContain("Hello {{first_name}}");
    expect(arg.designed.html).not.toMatch(/script|onclick/);

    fireEvent.click(screen.getByRole("radio", { name: "Simple message" }));
    expect(screen.getByText("Formatted editor")).toBeInTheDocument();
  });
});

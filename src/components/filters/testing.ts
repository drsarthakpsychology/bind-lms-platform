import { fireEvent, screen, within } from "@testing-library/react";

/** Test helpers for screens that use the small Filter button. */
export const filterButton = () => screen.getByRole("button", { name: /^Filter(,|$)/ });

export function openFilter() {
  fireEvent.click(filterButton());
  return within(screen.getByRole("dialog", { name: "Filter" }));
}

/** Open the panel, pick each choice, and press Apply. */
export function pickFilter(...names: (string | RegExp)[]) {
  const panel = openFilter();
  for (const name of names) fireEvent.click(panel.getByRole("radio", { name }));
  fireEvent.click(panel.getByRole("button", { name: "Apply" }));
}

/** The choices of one group as they read ("Missing 2"), with the panel closed again. */
export function filterChoices(group: string): (string | null | undefined)[] {
  const panel = openFilter();
  const out = within(panel.getByRole("group", { name: group })).getAllByRole("radio").map((r) => r.closest("label")?.textContent);
  fireEvent.click(filterButtonBehindPanel());
  return out;
}
const filterButtonBehindPanel = () => document.querySelector<HTMLElement>("[data-filter-button]")!;

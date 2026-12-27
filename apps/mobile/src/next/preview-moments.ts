/**
 * Moments Kavya can choose in the preview's bar ("OPD cancelled", "Course is over"), each set up by a mock file:
 *   addMoment("OPD cancelled", () => setScene("cancelled"));
 * Afterwards everything on the screen is fetched again. Mock builds only: nothing here is read in a live build.
 */
const moments = new Map<string, () => void>();
export const addMoment = (name: string, run: () => void): void => void moments.set(name, run);
export const momentNames = (): string[] => [...moments.keys()];
export const runMoment = (name: string): void => moments.get(name)?.();

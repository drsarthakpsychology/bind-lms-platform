/** One clock for the invented clinic, so Today and the OPD page tell the same time. The preview opens at 10:42 and the clock goes on from there. */
let opened = Date.now();
let start = Date.parse(`${new Date(opened + 5.5 * 3600_000).toISOString().slice(0, 10)}T10:42:00+05:30`);
export const mockNow = (): number => start + Date.now() - opened;
export const setMockClock = (ms: number): void => {
  start = ms;
  opened = Date.now();
};

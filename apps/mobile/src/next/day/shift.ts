/** Only the preview with invented people: a scene plays at its own hour of the same day. A real build never moves it. */
let shift = 0;
export const shiftOf = (): number => shift;
export function setShift(ms: number): void {
  if (process.env.EXPO_PUBLIC_API_MODE === "mock") shift = ms;
}

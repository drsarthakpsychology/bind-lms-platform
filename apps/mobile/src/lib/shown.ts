import { config } from "./config";

/**
 * Design pages (the kit gallery at /kit) open only in the browser build that
 * runs on sample data, and in development. Never in a release build.
 */
export const designPages: boolean = config.apiMode === "mock" || (typeof __DEV__ !== "undefined" && __DEV__);

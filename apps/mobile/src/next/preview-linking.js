/* Used only by the preview (metro.config.js): the first page comes from "#/page", and the address bar is left alone. */
export { getPathFromState } from "expo-router/build/fork/getPathFromState";
export { getStateFromPath } from "expo-router/build/fork/getStateFromPath";
export const getInitialURL = () => {
  const at = window.location.hash.replace(/^#/, "");
  return at.startsWith("/") ? at : "/";
};
export const getRootURL = () => "/";
export const subscribe = () => () => undefined;

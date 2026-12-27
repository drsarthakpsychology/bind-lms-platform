/**
 * Used only by the preview (metro.config.js), in the place of expo-router's browserHistoryAdapter: the page stands after
 * "#", so the address stays valid on a plain host and the browser's Back still works. Where a page may not touch its
 * address at all (a closed frame), it is simply left alone.
 */
export function createBrowserHistoryAdapter() {
  const own = [];
  const write = (how, id, path) => {
    try {
      window.history[how]({ id }, "", `#${path}`);
    } catch {
      /* a closed frame */
    }
  };
  const go = (n) =>
    new Promise((resolve) => {
      const done = () => {
        clearTimeout(t);
        window.removeEventListener("popstate", done);
        const i = own.indexOf(done);
        if (i > -1) own.splice(i, 1);
        resolve();
      };
      own.push(done);
      const t = setTimeout(done, 100);
      window.addEventListener("popstate", done);
      try {
        window.history.go(n);
      } catch {
        done();
      }
    });
  let queue = Promise.resolve();
  return {
    apply: (e) => {
      queue = queue.then(() => (e.op === "go" ? (e.delta ? go(e.delta) : undefined) : write(e.op === "push" && window.history.state?.id !== e.entryId ? "pushState" : "replaceState", e.entryId, e.path)));
    },
    listen: (listener) => {
      const on = () => {
        if (own.length) return;
        const id = window.history.state?.id;
        listener({ id: typeof id === "string" ? id : null, path: window.location.hash.slice(1) || "/" });
      };
      window.addEventListener("popstate", on);
      return () => window.removeEventListener("popstate", on);
    },
  };
}

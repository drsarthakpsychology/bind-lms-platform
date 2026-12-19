import * as React from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { Writable } from "node:stream";

/**
 * Smoke test: every admin page (and the admin layout) is loaded and rendered as
 * the server would, with a made-up database and a signed-in admin.
 *
 * Why: a server page that calls a plain function living in a "use client" file
 * loads fine in unit tests and then fails on the live site with "Attempted to
 * call x() from the server" (the course editor and the Clinic overview, Dec
 * 2026). Here every "use client" file in src is replaced the way the server
 * sees it: its components render nothing, and calling anything else in it
 * throws that same sentence. So the mistake fails this test.
 *
 * Four passes per page: an empty database and a database where every read finds
 * a row, each with every section switch on and off.
 *  - Empty database: the page must render, or leave through notFound/redirect.
 *    Any other error fails.
 *  - Rows found: the rows are made up (every text field is "x"), so only the
 *    server-calls-client mistake fails. It is there to get past the "not found"
 *    exits of pages such as /admin/courses/[courseId].
 */

const SRC = join(process.cwd(), "src");
const ADMIN = join(SRC, "app", "(dashboard)", "admin");
const ID = "00000000-0000-4000-8000-000000000001";

const h = vi.hoisted(() => {
  const ID = "00000000-0000-4000-8000-000000000001";
  const state = { rows: false, flags: true };

  class BoundaryError extends Error {}
  class LeaveError extends Error {
    constructor(kind: string) {
      super(`left the page: ${kind}`);
    }
  }

  /** A made-up row: any column asked for has a value of a likely kind. */
  const row: Record<string, unknown> = new Proxy(
    {},
    {
      get(_t, key) {
        if (typeof key !== "string" || key === "then" || key === "toJSON") return undefined;
        if (key === "id" || /_id$|Id$/.test(key)) return ID;
        if (/_at$|At$|date|_on$|^day$/.test(key)) return "2026-12-19T06:00:00.000Z";
        if (/^(is|has|can)_|^(is|has|can)[A-Z]|published|active|enabled|archived|hidden/.test(key)) return true;
        if (/count|total|order|position|minutes|marks|score|seconds|size|number|index|capacity|percent/.test(key)) return 1;
        if (key === "role") return "student";
        return "x";
      },
    },
  );

  /** A stand-in for the Supabase client: every query answers at once, with no rows or with the made-up row. */
  function db(): unknown {
    const result = (one: boolean) => ({ data: state.rows ? (one ? row : [row]) : one ? null : [], error: null, count: state.rows ? 1 : 0, status: 200, statusText: "OK" });
    const chain = (one: boolean): unknown =>
      new Proxy(function () {}, {
        get(_t, key) {
          if (key === "then") return (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) => Promise.resolve(result(one)).then(ok, bad);
          if (typeof key !== "string") return undefined;
          if (key === "single" || key === "maybeSingle") return () => chain(true);
          return () => chain(one);
        },
      });
    const user = { id: ID, email: "admin@example.test" };
    return {
      from: () => chain(false),
      rpc: () => chain(false),
      schema: () => db(),
      channel: () => ({ on: () => ({ subscribe: () => ({}) }), subscribe: () => ({}) }),
      removeChannel: () => {},
      auth: {
        getUser: async () => ({ data: { user }, error: null }),
        getSession: async () => ({ data: { session: { user, access_token: "t" } }, error: null }),
        getClaims: async () => ({ data: { claims: { sub: ID, email: user.email } }, error: null }),
        signOut: async () => ({ error: null }),
        admin: {
          listUsers: async () => ({ data: { users: state.rows ? [user] : [] }, error: null }),
          getUserById: async () => ({ data: { user: state.rows ? user : null }, error: null }),
        },
      },
      storage: {
        from: () => ({
          createSignedUrl: async () => ({ data: { signedUrl: "https://files.example.test/x" }, error: null }),
          createSignedUrls: async () => ({ data: [], error: null }),
          getPublicUrl: () => ({ data: { publicUrl: "https://files.example.test/x" } }),
          list: async () => ({ data: [], error: null }),
          download: async () => ({ data: null, error: null }),
        }),
      },
    };
  }

  /** A "use client" file as the server sees it: components render nothing, anything else cannot be called. */
  function clientModule(file: string, defaultName: string | null = null) {
    const made = new Map<string, unknown>();
    return new Proxy(
      {},
      {
        has: (_t, key) => typeof key === "string" && key !== "then",
        get(_t, key) {
          if (typeof key !== "string" || key === "then") return undefined;
          if (key === "__esModule") return true;
          let v = made.get(key);
          if (!v) {
            // A default export goes by the name its own file gives it (a default helper is not a component).
            const name = key === "default" ? (defaultName ?? "Default") : key;
            const component = /^[A-Z]/.test(name) && !/^[A-Z][A-Z0-9_]*$/.test(name);
            v = component
              ? Object.assign(() => null, { displayName: `Client(${key})` })
              : () => {
                  if (/^use[A-Z]/.test(name)) throw new BoundaryError(`Attempted to call ${name}() from the server but ${name} is a hook on the client (${file}).`);
                  throw new BoundaryError(`Attempted to call ${name}() from the server but ${name} is on the client (${file}). Move it to a plain file both sides can import.`);
                };
            made.set(key, v);
          }
          return v;
        },
      },
    );
  }

  const profile = {
    id: ID,
    email: "admin@example.test",
    full_name: "Test Admin",
    role: "admin",
    status: "active",
    access_expires_at: null,
    active_session_token: "t",
    created_at: "2026-01-01T00:00:00.000Z",
  };

  return { state, db, clientModule, BoundaryError, LeaveError, profile };
});

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => h.db(), createAdminClient: () => h.db() }));
vi.mock("@/lib/auth/session", async (orig) => ({
  ...(await orig<Record<string, unknown>>()),
  getSession: async () => ({ status: "ok", profile: h.profile }),
}));
vi.mock("@/lib/flags", async (orig) => {
  const status = () => (h.state.flags ? "unlocked" : "off");
  return {
    ...(await orig<Record<string, unknown>>()),
    readFlags: async () => new Proxy({}, { get: (_t, k) => (typeof k === "string" && k !== "then" ? status() : undefined) }),
    isFeatureEnabled: async () => h.state.flags,
    isFeatureLive: async () => h.state.flags,
    getFeatureStatus: async () => status(),
    requireFeature: async () => {
      if (!h.state.flags) throw new h.LeaveError("redirect (section off)");
      return true;
    },
  };
});
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, getAll: () => [], has: () => false, set: () => {}, delete: () => {}, toString: () => "" }),
  headers: async () => new Headers({ host: "localhost:3000", "user-agent": "smoke" }),
  draftMode: async () => ({ isEnabled: false }),
}));
vi.mock("next/navigation", () => {
  const leave = (kind: string) => () => {
    throw new h.LeaveError(kind);
  };
  return {
    redirect: leave("redirect"),
    permanentRedirect: leave("redirect"),
    notFound: leave("notFound"),
    forbidden: leave("forbidden"),
    unauthorized: leave("unauthorized"),
    RedirectType: { push: "push", replace: "replace" },
  };
});
vi.mock("next/cache", () => ({
  revalidatePath: () => {},
  revalidateTag: () => {},
  updateTag: () => {},
  refresh: () => {},
  unstable_noStore: () => {},
  unstable_cache: (fn: unknown) => fn,
  cacheLife: () => {},
  cacheTag: () => {},
}));
vi.mock("next/server", async (orig) => ({ ...(await orig<Record<string, unknown>>()), after: () => {}, connection: async () => {} }));
vi.mock("next/link", () => ({ default: ({ href, children }: { href: unknown; children?: React.ReactNode }) => <a href={typeof href === "string" ? href : "#"}>{children}</a> }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/dynamic", () => ({ default: () => () => null }));

function walk(dir: string, keep: (name: string) => boolean, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, keep, out);
    else if (keep(name)) out.push(p);
  }
  return out;
}

const isClientFile = (file: string) => /^\s*["']use client["']/.test(readFileSync(file, "utf8").replace(/^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*/, ""));
/** The name a file gives its default export, when it has one to go by. */
function defaultNameOf(file: string): string | null {
  const src = readFileSync(file, "utf8");
  const declared = /export\s+default\s+(?:async\s+)?(?:function\*?|class)\s+([\w$]+)/.exec(src);
  if (declared) return declared[1];
  const named = /export\s+default\s+([\w$]+)\s*;?[ \t]*(?:\n|$)/.exec(src);
  if (named && !/^(?:function|async|class|new|await|null|true|false)$/.test(named[1])) return named[1];
  return /export\s*\{[^}]*?([\w$]+)\s+as\s+default\b[^}]*\}(?!\s*from)/.exec(src)?.[1] ?? null;
}
const alias = (file: string) => "@/" + relative(SRC, file).split(sep).join("/").replace(/\.tsx?$/, "");

const routes = walk(ADMIN, (n) => n === "page.tsx" || n === "layout.tsx").sort();
const label = (file: string) => "/admin/" + relative(ADMIN, file).split(sep).join("/");

function paramsFor(file: string): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const m of relative(ADMIN, file).matchAll(/\[(\.\.\.)?([^\]]+)\]/g)) out[m[2]] = m[1] ? [ID] : ID;
  return out;
}

type Outcome = { errors: unknown[]; left: string | null };

async function renderRoute(file: string): Promise<Outcome> {
  const { prerenderToNodeStream } = await import("react-dom/static");
  const mod = (await import(/* @vite-ignore */ alias(file))) as { default: React.ComponentType<Record<string, unknown>>; generateMetadata?: (p: unknown) => unknown };
  const errors: unknown[] = [];
  const props = { params: Promise.resolve(paramsFor(file)), searchParams: Promise.resolve({}), children: null };
  try {
    if (mod.generateMetadata) await mod.generateMetadata(props);
    const Page = mod.default;
    const { prelude } = await prerenderToNodeStream(<Page {...props} />, { onError: (e) => void errors.push(e) });
    await new Promise<void>((done, fail) => {
      const sink = new Writable({
        write(_chunk, _enc, cb) {
          cb();
        },
      });
      sink.on("finish", done).on("error", fail);
      prelude.pipe(sink);
    });
  } catch (e) {
    if (!errors.includes(e)) errors.push(e);
  }
  const left = errors.find((e) => e instanceof h.LeaveError) as Error | undefined;
  return { errors: errors.filter((e) => !(e instanceof h.LeaveError)), left: left ? left.message : null };
}

const say = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

describe("every admin page renders on the server", () => {
  const clientFiles = walk(SRC, (n) => /\.tsx?$/.test(n) && !/\.(test|spec)\.|\.d\.ts$/.test(n)).filter(isClientFile);

  beforeAll(() => {
    for (const file of clientFiles) vi.doMock(alias(file), () => h.clientModule(relative(SRC, file).split(sep).join("/"), defaultNameOf(file)));
    // Nothing here may reach the network.
    vi.stubGlobal("fetch", async () => Response.json({}));
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("finds the admin pages and the use client files", () => {
    expect(routes.filter((r) => r.endsWith("page.tsx")).length).toBeGreaterThan(60);
    expect(clientFiles.length).toBeGreaterThan(300);
    // No admin page is itself a client file: each one is rendered for real below.
    expect(routes.filter(isClientFile).map(label)).toEqual([]);
  });

  it("the stand-in for a use client file throws the live site's sentence when the server calls into it", () => {
    const mod = h.clientModule("components/x.tsx") as Record<string, (...a: unknown[]) => unknown>;
    expect(() => mod.defaultSummary()).toThrow(/Attempted to call defaultSummary\(\) from the server/);
    expect(() => mod.MAX_ROWS()).toThrow(h.BoundaryError);
    expect(mod.Card()).toBeNull();
    expect(mod.default()).toBeNull();
    // A default export that is a helper, not a component, cannot be called either.
    const helper = h.clientModule("components/label.tsx", "makeLabel") as Record<string, (...a: unknown[]) => unknown>;
    expect(() => helper.default()).toThrow(/Attempted to call makeLabel\(\) from the server/);
    expect((h.clientModule("components/card.tsx", "Card") as Record<string, (...a: unknown[]) => unknown>).default()).toBeNull();
  });

  it.each(routes.map((file) => [label(file), file] as const))("%s", async (_name, file) => {
    for (const flags of [true, false]) {
      // Empty database: the page renders or leaves; nothing else.
      h.state.rows = false;
      h.state.flags = flags;
      const empty = await renderRoute(file);
      expect(empty.errors.map(say), `empty database, sections ${flags ? "on" : "off"}`).toEqual([]);

      // Rows found (made up): only a server call into a client file fails.
      h.state.rows = true;
      const full = await renderRoute(file);
      expect(full.errors.filter((e) => e instanceof h.BoundaryError).map(say), `rows found, sections ${flags ? "on" : "off"}`).toEqual([]);
    }
  });
});

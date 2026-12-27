import { describe, expect, it } from "vitest";
import { parseRestoreTarget } from "./restore-target";

const password = (address: string) => parseRestoreTarget(address)?.password;

describe("parseRestoreTarget", () => {
  it("reads every part", () => {
    expect(parseRestoreTarget("postgresql://postgres.abc:pw@db.example.com:6543/school")).toEqual({
      host: "db.example.com", port: "6543", user: "postgres.abc", password: "pw", database: "school", project: "abc",
    });
    expect(parseRestoreTarget("postgres://u:pw@h")).toMatchObject({ port: "5432", database: "postgres" });
  });
  it("gives the real password for one with signs in it", () => {
    for (const real of ["a@b#c%d", "p/w?x:y", "100%", "%40", "sp ace+é"]) {
      expect(password(`postgresql://u:${encodeURIComponent(real)}@h:5432/postgres`)).toBe(real);
    }
  });
  it("a password pasted with a raw @ or % still works", () => {
    expect(parseRestoreTarget("postgresql://u:a@b@h:5432/postgres")).toMatchObject({ password: "a@b", host: "h" });
    expect(password("postgresql://u:100%zz@h/postgres")).toBe("100%zz");
  });
  it("refuses an address cut short by a raw sign in the password, so no piece of it is shown", () => {
    for (const cut of ["user:12/REST@host", "user:12?REST@host", "user:12#REST@host", "user:a@12/REST@host", "12/REST"]) {
      expect(parseRestoreTarget(`postgresql://${cut}:5432/postgres`)).toBeNull();
    }
  });
  it("names the project for pooler and direct addresses", () => {
    const project = (address: string) => parseRestoreTarget(address)?.project;
    expect(project("postgresql://postgres.liveref:pw@pooler.example.com:5432/postgres")).toBe("liveref");
    expect(project("postgresql://postgres.testref:pw@pooler.example.com:5432/postgres")).toBe("testref");
    expect(project("postgresql://postgres:pw@db.liveref.supabase.co:5432/postgres")).toBe("liveref");
    expect(project("postgresql://postgres:pw@localhost/postgres")).toBeNull();
  });
  it("refuses what is no database address", () => {
    for (const bad of ["", "hello", "https://example.com", "postgresql://u:a#b@h:5432/postgres"]) expect(parseRestoreTarget(bad)).toBeNull();
  });
});

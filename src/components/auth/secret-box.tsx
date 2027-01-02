"use client";

import { useState } from "react";

/** A password box with Show beside it: typing one on a phone is error-prone. The label stands above it. */
export function SecretBox({ label, id = "password", ...box }: { label: string; id?: string } & Omit<React.ComponentProps<"input">, "type" | "id">) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className="f-secret">
        <input id={id} type={show ? "text" : "password"} {...box} />
        <button type="button" onClick={() => setShow((x) => !x)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}>{show ? "Hide" : "Show"}</button>
      </div>
    </div>
  );
}

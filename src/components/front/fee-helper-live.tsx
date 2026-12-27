"use client";

import * as React from "react";
import { wireFee } from "../../../public/front/fee.js";
import { FeeHelper } from "./fee-helper";
import { FEE_CSS } from "./styles/fee";

/** The fee helper for a normal page (such as /fees): the same markup, words and look as on the homepage. */
export function FeeHelperLive(props: React.ComponentProps<typeof FeeHelper>) {
  const box = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const form = box.current?.querySelector("form");
    return form ? wireFee(form) : undefined;
  }, []);
  return (
    <div ref={box} className="f-scope">
      <style href="vibha-fee-helper" precedence="medium">{FEE_CSS}</style>
      <FeeHelper {...props} />
    </div>
  );
}

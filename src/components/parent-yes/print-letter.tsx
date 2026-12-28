"use client";

import { Printer } from "lucide-react";
import { primaryButton } from "@/components/ds/parts";

/** On phones too: there the same press also saves the letter as a PDF. */
export function PrintLetter() {
  return (
    <button type="button" onClick={() => window.print()} className={`${primaryButton} sm:self-start`}>
      <Printer aria-hidden />
      Print or save as PDF
    </button>
  );
}

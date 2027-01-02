"use client";

import { OnceHint } from "@/components/help/once-hint";

/** What the word means, on the first OPD page a student opens and never again (the app says the same). */
export const OPD_MEANS = "OPD means outpatient department: people come to see the doctor and go home the same day.";
export const WhatIsOpd = () => (
  <OnceHint id="what-is-opd" className="max-w-[60ch] type-body text-muted-foreground">
    {OPD_MEANS}
  </OnceHint>
);

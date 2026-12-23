"use client";

import * as React from "react";
import { STEPPER_MAX, type AnswerValue, type FormField, type HowBase } from "@/lib/forms/fields";
import { ChoiceField, DateField, EmailField, LongTextField, ManyField, NumberField, PhoneField, SelectField, StepperField, TextField, TickField, TimeField, YesNoField } from "./kit";

export type Values = Record<string, AnswerValue | undefined>;

/** What one of our own forms adds to a question: words, rules, and a part it draws itself (a calendar, a file). */
export type How = HowBase & {
  /** Drawn by the form instead of the kit. Its answer is one string: "" means not answered. */
  draw?: (p: { id: string; label: string; required: boolean; help?: string; error?: string; value: string; onChange: (v: string) => void; values: Readonly<Values> }) => React.ReactNode;
  /** The phone keyboard and autofill of a short answer. */
  input?: React.ComponentProps<typeof TextField>["input"];
  /** The same for a long answer. */
  area?: React.ComponentProps<typeof LongTextField>["area"];
};
export type Hows = Readonly<Record<string, How>>;

/** Questions drawn from their definitions with the form kit (KitForm uses it for each screen). */
export function FormFields({
  fields,
  values,
  onChange,
  onBlur,
  errors = {},
  idPrefix = "q",
  how = {},
}: {
  fields: readonly FormField[];
  values: Readonly<Values>;
  onChange: (key: string, v: AnswerValue) => void;
  onBlur?: (key: string) => void;
  errors?: Readonly<Record<string, string>>;
  idPrefix?: string;
  how?: Hows;
}) {
  return (
    <div className="space-y-7" data-form-step={fields.length === 1 ? "one" : "some"}>
      {fields.map((f) => (
        <div key={f.key} data-q={f.key}>
          <Question f={f} how={how[f.key]} values={values} value={values[f.key]} error={errors[f.key]} id={`${idPrefix}-${f.key}`} onChange={(v) => onChange(f.key, v)} onBlur={() => onBlur?.(f.key)} />
        </div>
      ))}
    </div>
  );
}

function Question({ f, how = {}, values, value, error, id, onChange, onBlur }: { f: FormField; how?: How; values: Readonly<Values>; value: AnswerValue | undefined; error?: string; id: string; onChange: (v: AnswerValue) => void; onBlur: () => void }) {
  const common = { id, label: f.label, required: f.required, help: f.help, error };
  if (how.draw) return how.draw({ ...common, value: typeof value === "string" ? value : "", onChange, values });
  const words = { names: how.names, notes: how.notes };
  if (f.type === "multiple_choice") return <ManyField {...common} {...words} options={f.options ?? []} value={Array.isArray(value) ? value : value ? [value] : []} onChange={onChange} />;
  const text = Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
  if (f.type === "checkbox") return <TickField {...common} value={text === "Yes" || text === "yes"} onChange={(on) => onChange(on ? "Yes" : "")} />;
  const p = { ...common, value: text, onChange, onBlur };
  const name = /^(full |your )?name$/i.test(f.label.trim());
  switch (f.type) {
    case "long_text":
      return <LongTextField {...p} max={how.max} placeholder={how.placeholder} area={how.area} />;
    case "email":
      return <EmailField {...p} />;
    case "phone":
      return <PhoneField {...p} />;
    case "number":
      return <NumberField {...p} />;
    case "date":
      return <DateField {...p} min={how.minDate} />;
    case "time":
      return <TimeField {...p} />;
    case "stepper":
      return <StepperField {...p} min={how.min} max={how.max ?? STEPPER_MAX} />;
    case "yes_no":
      return <YesNoField {...p} />;
    case "single_choice":
      return <ChoiceField {...p} {...words} options={f.options ?? []} />;
    case "dropdown":
      return <SelectField {...p} {...words} options={f.options ?? []} />;
    default:
      return <TextField {...p} input={{ type: "text", autoComplete: name ? "name" : undefined, autoCapitalize: name ? "words" : undefined, ...(how.max ? { maxLength: how.max } : {}), ...(how.placeholder ? { placeholder: how.placeholder } : {}), ...how.input }} />;
  }
}

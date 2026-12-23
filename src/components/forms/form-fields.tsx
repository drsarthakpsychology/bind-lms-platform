"use client";

import * as React from "react";
import { STEPPER_MAX, type AnswerValue, type FormField } from "@/lib/forms/fields";
import { ChoiceField, DateField, EmailField, LongTextField, ManyField, NumberField, PhoneField, SelectField, StepperField, TextField, TickField, TimeField, YesNoField } from "./kit";

export type Values = Record<string, AnswerValue | undefined>;

/** Questions drawn from their definitions with the form kit (KitForm uses it for each screen). */
export function FormFields({
  fields,
  values,
  onChange,
  onBlur,
  errors = {},
  idPrefix = "q",
}: {
  fields: readonly FormField[];
  values: Readonly<Values>;
  onChange: (key: string, v: AnswerValue) => void;
  onBlur?: (key: string) => void;
  errors?: Readonly<Record<string, string>>;
  idPrefix?: string;
}) {
  return (
    <div className="space-y-7" data-form-step={fields.length === 1 ? "one" : "some"}>
      {fields.map((f) => (
        <div key={f.key} data-q={f.key}>
          <Question f={f} value={values[f.key]} error={errors[f.key]} id={`${idPrefix}-${f.key}`} onChange={(v) => onChange(f.key, v)} onBlur={() => onBlur?.(f.key)} />
        </div>
      ))}
    </div>
  );
}

function Question({ f, value, error, id, onChange, onBlur }: { f: FormField; value: AnswerValue | undefined; error?: string; id: string; onChange: (v: AnswerValue) => void; onBlur: () => void }) {
  const common = { id, label: f.label, required: f.required, help: f.help, error };
  if (f.type === "multiple_choice") return <ManyField {...common} options={f.options ?? []} value={Array.isArray(value) ? value : value ? [value] : []} onChange={onChange} />;
  const text = Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
  if (f.type === "checkbox") return <TickField {...common} value={text === "Yes" || text === "yes"} onChange={(on) => onChange(on ? "Yes" : "")} />;
  const p = { ...common, value: text, onChange, onBlur };
  const name = /^(full |your )?name$/i.test(f.label.trim());
  switch (f.type) {
    case "long_text":
      return <LongTextField {...p} />;
    case "email":
      return <EmailField {...p} />;
    case "phone":
      return <PhoneField {...p} />;
    case "number":
      return <NumberField {...p} />;
    case "date":
      return <DateField {...p} />;
    case "time":
      return <TimeField {...p} />;
    case "stepper":
      return <StepperField {...p} max={STEPPER_MAX} />;
    case "yes_no":
      return <YesNoField {...p} />;
    case "single_choice":
      return <ChoiceField {...p} options={f.options ?? []} />;
    case "dropdown":
      return <SelectField {...p} options={f.options ?? []} />;
    default:
      return <TextField {...p} input={{ type: "text", autoComplete: name ? "name" : undefined, autoCapitalize: name ? "words" : undefined }} />;
  }
}

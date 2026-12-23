import * as React from "react";
import { View } from "react-native";

import { ApiFailure } from "@/api/errors";
import { Button, Field, Row, RowList, Sheet, T } from "@/ds";
import { space } from "@/theme";
import { adminCalls, useAdminAction, useStudentDetails } from "../api";
import type { AdminDetailsValues, AdminStudentDetails } from "../contract";
import { day } from "../format";
import { Facts, OptionRow, SmallButton } from "../kit";
import { useAdminRole } from "../role";

type Key = keyof AdminDetailsValues;
type Errors = Partial<Record<Key, string>>;

const LABELS: Record<Key, string> = {
  full_name: "Full name",
  phone: "Mobile (WhatsApp)",
  city: "City",
  state: "State",
  country: "Country",
  qualification: "Highest qualification",
  institution: "College or workplace",
  occupation: "Right now you are",
};

const SHOWN: Key[] = ["city", "state", "qualification", "institution", "occupation"];

/** Inside "Their details": the rest of what they filled in, the last change, and the one "Edit details" button. */
export function StudentDetailsBlock({ id }: { id: string }) {
  const q = useStudentDetails(id);
  const { canWrite } = useAdminRole();
  const [open, setOpen] = React.useState(false);
  const d = q.data;
  if (!d) return null;
  const last = d.lastChange;
  return (
    <View style={{ gap: space[3] }} testID="student-details">
      {d.hasDetails ? <Facts items={[...SHOWN, ...(d.values.state === "Outside India" ? (["country"] as Key[]) : [])].map((key) => ({ label: LABELS[key], value: d.values[key] || "Not set" }))} /> : null}
      {last ? (
        <T v="small" tone="muted" testID="details-last-change">
          Last changed {day(last.at, true)} by {last.by}
          {last.fields.length ? `: ${last.fields.join(", ")}` : ""}
        </T>
      ) : null}
      {canWrite && d.canWrite ? (
        <View style={{ flexDirection: "row" }}>
          <SmallButton label="Edit details" testID="edit-details" onPress={() => setOpen(true)} />
        </View>
      ) : null}
      {canWrite && d.canWrite ? <EditSheet id={id} data={d} open={open} onClose={() => setOpen(false)} /> : null}
    </View>
  );
}

/** A short grouped form. The three choice fields open a list in the same sheet. */
function EditSheet({ id, data, open, onClose }: { id: string; data: AdminStudentDetails; open: boolean; onClose: () => void }) {
  const { run, busy } = useAdminAction();
  const [v, setV] = React.useState<AdminDetailsValues>(data.values);
  const [errors, setErrors] = React.useState<Errors>({});
  const [picking, setPicking] = React.useState<"state" | "qualification" | "occupation" | null>(null);
  // Each time it opens, start from what the server has now.
  const [seen, setSeen] = React.useState(false);
  if (open !== seen) {
    setSeen(open);
    if (open) {
      setV(data.values);
      setErrors({});
      setPicking(null);
    }
  }
  const set = (key: Key, value: string) => {
    setV((x) => ({ ...x, [key]: value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
  };
  const save = () =>
    run(
      "edit-details",
      async () => {
        try {
          return await adminCalls.saveStudentDetails(id, v);
        } catch (e) {
          if (e instanceof ApiFailure && e.details.errors) setErrors(e.details.errors as Errors);
          throw e;
        }
      },
      { done: (r) => (!r.changed.length ? "Nothing changed" : r.logged ? "Saved" : "Saved, but the change history could not be written") },
    ).then((r) => r && onClose());

  const text = (key: Key, phone?: boolean) => <Field label={LABELS[key]} value={v[key]} onChangeText={(s) => set(key, s)} error={errors[key]} keyboardType={phone ? "phone-pad" : "default"} autoCapitalize={phone ? "none" : "words"} autoCorrect={false} testID={`edit-${key}`} />;
  const choice = (key: "state" | "qualification" | "occupation") => (
    <View>
      <RowList bare>
        <Row title={LABELS[key]} meta={v[key] || "Not set"} onPress={() => setPicking(key)} chevron testID={`edit-${key}`} />
      </RowList>
      {errors[key] ? (
        <T v="small" tone="danger">
          {errors[key]}
        </T>
      ) : null}
    </View>
  );
  const options = picking ? data.choices[picking === "state" ? "states" : picking === "qualification" ? "qualifications" : "occupations"] : [];

  return (
    <Sheet open={open} onClose={onClose} title={picking ? LABELS[picking] : "Edit details"} testID="edit-details-sheet">
      {picking ? (
        <View style={{ gap: space[2] }}>
          {options.map((o) => (
            <OptionRow
              key={o}
              label={o}
              on={v[picking] === o}
              testID={`option-${o}`}
              onPress={() => {
                set(picking, o);
                setPicking(null);
              }}
            />
          ))}
          <Button kind="text" full label="Back" onPress={() => setPicking(null)} />
        </View>
      ) : (
        <View style={{ gap: space[4] }}>
          {data.hasDetails ? null : (
            <T v="small" tone="muted">
              They have not filled their form yet. You can save just the name and mobile, or fill everything.
            </T>
          )}
          <T v="h3">Name and mobile</T>
          {text("full_name")}
          {text("phone", true)}
          <T v="h3">Where they live</T>
          {choice("state")}
          {v.state === "Outside India" ? text("country") : null}
          {text("city")}
          <T v="h3">Study and work</T>
          {choice("qualification")}
          {text("institution")}
          {choice("occupation")}
          <T v="small" tone="muted">
            Sign-in email: {data.email}. It cannot be changed here.
          </T>
          <Button label="Save" busy={busy === "edit-details"} onPress={save} testID="edit-details-save" />
        </View>
      )}
    </Sheet>
  );
}

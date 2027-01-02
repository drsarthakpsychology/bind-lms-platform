import * as React from "react";

import { messageOf } from "@/api/errors";
import { COLLEGE_KINDS, crmWord, SKIP_WORDS, type CollegePasted } from "@/api/contract-crm";
import { crmApi } from "../api/crm";
import { Badge, Beside, Button, changed, Field, Notice, Panel, Quiet, Row, say, T } from "../kit";
import { many } from "../students/logic";

/** Many colleges at once: paste the rows, look at what was read, then save. Doubles are left out and say so. */
export function PasteColleges({ onClose }: { onClose: () => void }) {
  const [text, setText] = React.useState("");
  const [seen, setSeen] = React.useState<CollegePasted | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  const ask = async (save: boolean) => {
    setFault(null);
    try {
      const r = await crmApi.paste({ text, save });
      if (!save) return setSeen(r);
      say(`${many(r.saved, "college")} saved`);
      changed("college.change");
      onClose();
      return true;
    } catch (e) {
      setFault(messageOf(e));
      return false;
    }
  };
  const out = seen ? seen.rows.length - seen.fresh : 0;
  return (
    <Panel
      open
      onClose={onClose}
      title={seen ? "Is this right?" : "Add many colleges"}
      foot={
        seen ? (
          <Beside min={7} grow={[2, 3]}>
            <Quiet onPress={() => setSeen(null)}>Back</Quiet>
            <Button icon="check" off={seen.fresh ? false : "Nothing new to save"} onPress={() => ask(true)} testID="paste-save">{seen.fresh ? `Save ${seen.fresh}` : "Save"}</Button>
          </Beside>
        ) : (
          <Button icon="next" off={text.trim() ? false : "Paste the rows first"} onPress={() => ask(false)} testID="paste-look">Look at the list</Button>
        )
      }
    >
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
      {seen ? (
        <>
          <T tone="soft">{`${seen.fresh} new${out ? `, ${out} left out` : ""}.${seen.cut ? ` ${seen.cut} more rows did not fit. Paste them after these.` : ""}`}</T>
          {seen.rows.map((r) => (
            <Row key={r.line} title={r.name || `Row ${r.line}`} sub={[r.city, crmWord(COLLEGE_KINDS, r.kind), r.contact, r.role, r.phone, r.email, r.note].filter(Boolean).join(" · ") || "Only the name"} more={r.skip ? <Badge tone="careful">{SKIP_WORDS[r.skip]}</Badge> : undefined} />
          ))}
        </>
      ) : (
        <Field label="Paste the rows here" help="One college in a row. Words on top: Name, City, Kind, Contact person, Role, Phone, Email, Notes. Only the name is needed." value={text} onChange={setText} lines={8} max={200000} testID="paste-text" />
      )}
    </Panel>
  );
}

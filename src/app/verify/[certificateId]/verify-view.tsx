import Link from "next/link";
import * as React from "react";
import { Facts, Head } from "@/components/front/parts";
import { longDate, type CertStatus } from "@/lib/certificates/kinds";

/**
 * What the public verify page shows for one credential. Only public fields:
 * never an email, a phone number or the reason for a revoke.
 */
export type VerifyFacts = {
  status: CertStatus;
  name: string;
  title: string;
  /** "Certificate", "Provisional certificate", "Badge"... */
  what: string;
  paragraph: string | null;
  credentialId: string;
  /** yyyy-mm-dd */
  issuedOn: string | null;
  expiresOn: string | null;
  revokedOn: string | null;
  replacedBy: string | null;
  /** The student joined online. */
  online?: boolean;
};

/** The word of each state, and its colour (styles/plain.ts). */
const HEAD: Record<CertStatus, { word: string; tone?: "good" | "wait" | "bad" }> = {
  valid: { word: "Verified", tone: "good" },
  provisional: { word: "Provisional", tone: "wait" },
  expired: { word: "Expired" },
  revoked: { word: "Revoked", tone: "bad" },
  not_issued: { word: "Not issued" },
};
const WORD = "Check a certificate";
const State = ({ word, tone }: { word: string; tone?: string }) => <p className="v-state" data-tone={tone}>{word}</p>;

export function verifySentence(f: VerifyFacts): string {
  switch (f.status) {
    case "valid":
      return f.expiresOn ? `This is a real ${f.what.toLowerCase()} from VIBHA School of Psychology, valid until ${longDate(f.expiresOn)}.` : `This is a real ${f.what.toLowerCase()} from VIBHA School of Psychology.`;
    case "provisional":
      return f.expiresOn ? `This is a real provisional certificate from VIBHA School of Psychology. It is valid until ${longDate(f.expiresOn)}.` : "This is a real provisional certificate from VIBHA School of Psychology.";
    case "expired":
      return f.expiresOn ? `This certificate was real, and it ran out on ${longDate(f.expiresOn)}. It is no longer valid.` : "This certificate has run out. It is no longer valid.";
    case "revoked":
      return f.revokedOn ? `VIBHA School of Psychology withdrew this certificate on ${longDate(f.revokedOn)}. It is not valid.` : "VIBHA School of Psychology withdrew this certificate. It is not valid.";
    default:
      return "This certificate has not been issued yet.";
  }
}

export function VerifyView({ facts, certificate }: { facts: VerifyFacts; certificate?: React.ReactNode }) {
  const rows: { k: string; v: React.ReactNode }[] = [];
  if (facts.issuedOn && facts.status !== "not_issued") rows.push({ k: "Issued", v: longDate(facts.issuedOn) });
  if (facts.expiresOn) rows.push({ k: facts.status === "expired" ? "Ran out" : "Valid until", v: longDate(facts.expiresOn) });
  if (facts.revokedOn && facts.status === "revoked") rows.push({ k: "Revoked", v: longDate(facts.revokedOn) });
  if (facts.online) rows.push({ k: "Joined", v: "Online" });
  if (facts.replacedBy) rows.push({ k: "Replaced by", v: <a href={`/verify/${encodeURIComponent(facts.replacedBy)}`}>{facts.replacedBy}</a> });
  rows.push({ k: "Issued by", v: "VIBHA School of Psychology" });
  rows.push({ k: "Certificate ID", v: facts.credentialId });

  return (
    <div data-status={facts.status}>
      <Head path="/verify" word={WORD} title={facts.name} answer={facts.title} />
      <div className="p-part p-wideBody">
        <div className="p-body">
          <State {...HEAD[facts.status]} />
          <p>{verifySentence(facts)}</p>
          {facts.paragraph && facts.status !== "revoked" ? <p className="v-said">{facts.paragraph}</p> : null}
          <Facts items={rows} />
          {certificate ? <div className="v-paper">{certificate}</div> : null}
        </div>
      </div>
    </div>
  );
}

function NoResult({ status, word, title, text, children }: { status: string; word: string; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div data-status={status}>
      <Head path="/verify" word={WORD} title={title} />
      <div className="p-part">
        <div className="p-body">
          <State word={word} />
          <p>{text}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export function VerifyNotFound() {
  return (
    <NoResult status="not_found" word="Not found" title="We can't find this certificate" text="Check that the link or the ID was copied in full. If it was, the certificate was not issued by VIBHA School of Psychology.">
      <Link className="btn btn-blue f-go" href="/verify" prefetch={false}>Type the number again</Link>
    </NoResult>
  );
}

/** The record could not be read: says only that, never whether the certificate is real. */
export const VerifyFailed = () => <NoResult status="failed" word="Not checked" title="We could not check just now" text="This says nothing about the certificate. Wait a minute, then open this page again." />;

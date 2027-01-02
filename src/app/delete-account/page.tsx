import Link from "next/link";
import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo/page-meta";
import { Head, Part } from "@/components/front/parts";
import { PlainPage, siteView } from "@/components/front/plain-page";
import { LEGAL } from "@/lib/legal-constants";

export const revalidate = 3600;

export const metadata: Metadata = publicPageMeta({
  title: "Delete your account",
  description:
    "How to ask VIBHA School of Psychology to delete your account and data, in the Vibha Psychology app or by email.",
  path: "/delete-account",
});

const SUBJECT = "Delete my account";

/**
 * The public account deletion page Google Play asks for (the app's store
 * listing links here). It must work for someone who no longer has the app.
 */
export default async function DeleteAccountPage() {
  const mailto = `mailto:${LEGAL.contactEmail}?subject=${encodeURIComponent(SUBJECT)}`;
  return (
    <PlainPage v={await siteView()} path="/delete-account">
      <Head path="/delete-account" word="Your data" title="Delete your account" lead="For the Vibha Psychology app and this website: it is one account. Ask in either of these two ways." />
      <Part title="In the app">
        <ol className="p-steps">
          <li><h3>Open Vibha Psychology and log in.</h3></li>
          <li><h3>Tap Me, then Settings.</h3></li>
          <li><h3>Tap Ask to delete my account, then Send the request.</h3></li>
        </ol>
      </Part>
      <Part title="By email">
        <ol className="p-steps">
          <li><h3>Write to <a href={mailto}>{LEGAL.contactEmail}</a> from the email address you log in with.</h3></li>
          <li><h3>Subject: {SUBJECT}. Add your full name.</h3></li>
        </ol>
      </Part>
      <Part title="What happens next">
        <p>
          We reply within 7 days to check the request is really from you. Once it is, we delete your account within
          30 days and write to tell you it is done.
        </p>
      </Part>
      <Part id="what-goes" title="What we delete">
        <ul className="p-dots">
        <li>Your sign-in, name, email, phone number, profile photo and your parent&apos;s signed yes</li>
        <li>Your progress, answers, test results, highlights and notes</li>
        <li>Doubts, replies and class wall posts you wrote</li>
        <li>Assignment answers, files and voice recordings you handed in</li>
        <li>Your phone records (the app&apos;s phone id and push messages address) and notification settings</li>
      
        </ul>
      </Part>
      <Part id="what-stays" title="What we keep, and for how long">
        <ul className="p-dots">
        <li>Payment and invoice records, for at least eight years, because Indian tax law requires it.</li>
        <li>
          Class discussions other students replied to stay readable for them, with your words removed and no name
          shown.
        </li>
        <li>
          A certificate we issued you can stay on record, with the name printed on it, so it can still be checked.
          Tell us if you want it removed too.
        </li>
        <li>Your roll number may stay in our records, with no name or contact details linked to it.</li>
        <li>
          Our nightly database backups: a deleted account can stay in a backup copy for up to 13 months, then it is
          gone.
        </li>
      
        </ul>
        <p>
          You can also ask us to delete only part of your data, for example your voice recordings, without closing
          your account. Write to the same address.
        </p>
        <p className="soft">More in our <Link href="/policies/privacy" prefetch={false}>Privacy Policy</Link>. {LEGAL.operatingName}, {LEGAL.phone}.</p>
      </Part>
    </PlainPage>
  );
}

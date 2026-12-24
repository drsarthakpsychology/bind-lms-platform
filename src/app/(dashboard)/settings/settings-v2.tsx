import type * as React from "react";
import { Bell, MessageCircle, Smartphone } from "lucide-react";
import { PageFrame, Row, RowList, Section } from "@/components/ds";
import { MiddleTruncate } from "@/components/ui/middle-truncate";
import { logout } from "@/lib/auth/actions";
import { PermissionList } from "@/components/permissions/permission-list";
import { MyPhoto } from "@/components/profile-photo/my-photo";
import { ReminderSwitches } from "@/components/settings/reminder-switches";
import { StudyReminder } from "@/components/settings/study-reminder";
import type { ReminderPrefs } from "@/lib/app-api/contract";
import { DisplaySwitches, FeelSwitches, LearningSwitches, LogOutRow } from "./settings-controls";

/**
 * Settings (new design): grouped rows, like a phone's settings app. Who is
 * signed in, how the app looks, how it behaves while you learn, where your
 * notifications are, help, and log out last.
 */
export function SettingsV2({
  userId,
  name,
  email,
  roleLabel,
  rollNumber,
  student,
  whatsappHref,
  reminders,
  study = null,
  webKey = null,
  goal = null,
  devices = null,
  teamNumber = null,
}: {
  userId: string;
  name: string | null;
  email: string | null;
  roleLabel: string;
  rollNumber: string | null;
  student: boolean;
  whatsappHref: string;
  reminders: ReminderPrefs | null;
  /** The daily study reminder. Null: the server cannot send it yet (the phone makes its own). */
  study?: { on: boolean; time: string; phone: boolean; web: boolean } | null;
  /** The key for notices in this browser; null while the server cannot send them. */
  webKey?: string | null;
  /** Students with Study: the daily goal. */
  goal?: React.ReactNode;
  /** Admins: the "Devices signed in" section. */
  devices?: React.ReactNode;
  /** Students: "Show my number to my team?" (draws nothing when it does not apply). */
  teamNumber?: React.ReactNode;
}) {
  return (
    <PageFrame title="Settings" width="reading">
      <Section id="account" title="Account">
        <dl className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          <div className="flex min-h-14 min-w-0 items-center justify-between gap-4 py-2">
            <dt className="shrink-0 type-body font-semibold">Email</dt>
            <dd className="min-w-0 text-right type-small text-muted-foreground">
              <MiddleTruncate text={email ?? "Signed in"} />
            </dd>
          </div>
          <div className="flex min-h-14 min-w-0 items-center justify-between gap-4 py-2">
            <dt className="shrink-0 type-body font-semibold">Account</dt>
            <dd className="min-w-0 text-right type-small text-muted-foreground">{roleLabel}</dd>
          </div>
          {rollNumber ? (
            <div className="flex min-h-14 min-w-0 items-center justify-between gap-4 py-2">
              <dt className="shrink-0 type-body font-semibold">Roll number</dt>
              <dd className="min-w-0 text-right type-small text-muted-foreground type-num [overflow-wrap:anywhere]">{rollNumber}</dd>
            </div>
          ) : null}
        </dl>
      </Section>

      {student ? (
        <Section id="photo" title="Profile photo">
          <MyPhoto id={userId} name={name} />
        </Section>
      ) : null}

      <Section id="permissions" title="Permissions">
        <PermissionList webKey={webKey} />
      </Section>

      <Section id="display" title="Display">
        <DisplaySwitches />
        <p className="type-caption text-muted-foreground">Kept on this device.</p>
      </Section>

      <Section id="feel" title="Sound and touch">
        <FeelSwitches />
      </Section>

      {student ? (
        <Section id="learning" title="Learning">
          {goal}
          <LearningSwitches />
        </Section>
      ) : null}

      {student && study ? (
        <Section id="study-reminder" title="Study reminder">
          <StudyReminder {...study} />
        </Section>
      ) : null}

      {student && reminders ? (
        <Section id="reminders" title="Clinic reminders">
          <ReminderSwitches initial={reminders} />
        </Section>
      ) : null}

      {devices}

      {teamNumber}

      <Section id="updates" title="Updates and help">
        <RowList>
          <Row href="/notifications" icon={<Bell />} title="Notifications" />
          <Row href={whatsappHref} external icon={<MessageCircle />} title="Message us on WhatsApp" meta="Login, video or payment trouble" />
          <Row href="/app" icon={<Smartphone />} title="VIBHA on your phone" meta="The Android app, or your iPhone Home Screen" />
        </RowList>
      </Section>

      <Section id="session">
        <div className="border-y border-[var(--ds-hairline)]">
          <form action={logout}>
            <LogOutRow />
          </form>
        </div>
        <p className="type-caption text-muted-foreground">Your progress stays saved.</p>
      </Section>
    </PageFrame>
  );
}

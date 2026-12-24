import { MiddleTruncate } from "@/components/ui/middle-truncate";
import { Bell, Smartphone } from "lucide-react";
import { ColourBlindToggle } from "@/components/settings/colour-blind-toggle";
import { ReactionsToggle } from "@/components/reactions/reactions-toggle";
import { getSession } from "@/lib/auth/session";
import { logout } from "@/lib/auth/actions";
import { MobilePage } from "@/components/mobile/mobile-page";
import { PageHeader } from "@/components/design-system/page-header";
import { MobileSection } from "@/components/mobile/mobile-section";
import { MobileListItem } from "@/components/mobile/mobile-list-item";
import { BRAND } from "@/lib/brand";
import { LogoutButton } from "@/components/navigation/logout-button";

const ROLE_LABEL: Record<string, string> = { admin: "Admin", view_admin: "Admin (view only)", student: "Student", alumni: "Alumni" };
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { uiV2Role } from "@/lib/ui/v2-server";
import { LEGAL } from "@/lib/legal-constants";
import { PermissionList } from "@/components/permissions/permission-list";
import { MyPhoto } from "@/components/profile-photo/my-photo";
import { isFeatureEnabled } from "@/lib/flags";
import { DailyGoal } from "@/components/settings/daily-goal";
import { loadLearnState, saveLearnState } from "../study/actions";
import { SettingsV2 } from "./settings-v2";
import { ReminderSwitches } from "@/components/settings/reminder-switches";
import { activePushTargets } from "@/lib/app-api/devices";
import { webNoticeKey, webTargets } from "@/lib/web-push/server";
import { loadPrefs } from "@/lib/app-api/prefs";
import { loadMyDevices } from "@/lib/auth/my-devices";
import { DevicesSection } from "./devices-section";
import { TeamNumberSetting } from "@/components/clinic/team/number-setting";

/**
 * /settings: grouped progressive account screen (T41).
 *
 * The mobile principle: settings is NOT a giant scroll of every toggle. It is
 * a few grouped sections (Account, Shortcuts) each revealing its details
 * contextually, with one obvious action (log out) at the end.
 *
 * Honest data: profiles has id/role/active_session_token/expires_at (no
 * display_name/avatar), so the identity header shows the email + role from the
 * session, never a fabricated name. Preference toggles that the app does not
 * actually store are not rendered as fake switches; what exists here is real.
 *
 * Design pass (Nov 2026): settings only. The old "Shortcuts" (Courses, Wall)
 * repeated the main menu, the Account section repeated the email already in
 * the header block, and Accessibility was hidden in a grey fold at the
 * bottom. Now: who you are, the two preferences, notifications, log out.
 */

export default async function SettingsPage() {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);

  const { email, role } = session.profile;
  const roleLabel = ROLE_LABEL[role] ?? role;
  const mine = [session.profile.id];
  const [prefs, phones, webKey, browsers] =
    role === "student"
      ? await Promise.all([loadPrefs(session.profile.id), activePushTargets(mine).catch(() => []), webNoticeKey().catch(() => null), webTargets(mine).catch(() => [])])
      : [null, [], null, []];
  const reminders = prefs?.reminders ?? null;
  // Shown once the server can send it (studyReminderBy is there); until then the phone makes its own.
  const arrives = Boolean(prefs?.push) && phones.length + browsers.length > 0;
  const studyOn = Boolean(prefs?.studyReminder) && prefs?.studyReminderBy === "server";
  // Not offered where it could never arrive: no phone with the app, and no notices in the browser here.
  const study = prefs?.studyReminderBy && (arrives || webKey || studyOn) ? { on: studyOn, time: prefs.studyReminderTime, phone: arrives, web: Boolean(webKey) } : null;
  // Admins only: their browsers and phones (students never see this).
  const myDevices = await loadMyDevices(session.profile).catch(() => null);
  const devices = myDevices ? <DevicesSection lines={myDevices.lines} browsersReady={myDevices.browsersReady} /> : null;

  if (await uiV2Role(role)) {
    const learning = role === "student" && session.profile.scope !== "lectures_only" && (await isFeatureEnabled("learn"));
    return (
      <SettingsV2
        userId={session.profile.id}
        name={email}
        email={email}
        roleLabel={roleLabel}
        rollNumber={session.profile.roll_number ?? null}
        student={role === "student"}
        whatsappHref={`https://wa.me/${LEGAL.phone.replace(/[^\d]/g, "")}`}
        reminders={reminders}
        study={study}
        webKey={webKey}
        goal={learning ? <DailyGoal serverState={await loadLearnState()} save={saveLearnState} /> : null}
        devices={devices}
        teamNumber={role === "student" ? <TeamNumberSetting /> : null}
      />
    );
  }

  return (
    <MobilePage inset={false}>
      <PageHeader title="Settings" className="pb-0" />
      <div className="flex max-w-2xl flex-col gap-7 pt-4">
        {/* Who is signed in: one honest block (no fake name). */}
        <div className="flex items-center gap-3 rounded-lg border-2 border-foreground bg-card p-4 hard-shadow-sm">
          <div
            aria-hidden
            className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-primary font-pix text-lg text-primary-foreground"
          >
            {(email?.[0] ?? "S").toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <MiddleTruncate text={email ?? "Signed in"} className="text-body font-semibold text-foreground" />
            <p className="mt-0.5 text-small text-muted-foreground">
              {roleLabel} · {BRAND.shortName}
            </p>
          </div>
        </div>

        {role === "student" ? (
          <MobileSection title="Profile photo">
            <MyPhoto id={session.profile.id} name={email} />
          </MobileSection>
        ) : null}

        <MobileSection title="Permissions">
          <PermissionList />
        </MobileSection>

        {/* The two things this device remembers for you. */}
        <MobileSection title="Learning">
          <div className="rounded-lg border-2 border-foreground bg-card px-4 hard-shadow-xs">
            <ReactionsToggle />
          </div>
        </MobileSection>

        <MobileSection title="Accessibility">
          <div className="rounded-lg border-2 border-foreground bg-card px-4 hard-shadow-xs">
            <ColourBlindToggle />
          </div>
        </MobileSection>

        {reminders ? (
          <MobileSection title="Clinic reminders">
            <div className="rounded-lg border-2 border-foreground bg-card px-4 hard-shadow-xs">
              <ReminderSwitches initial={reminders} />
            </div>
          </MobileSection>
        ) : null}

        {devices}

        {role === "student" ? <TeamNumberSetting /> : null}

        <MobileSection title="Notifications">
          <MobileListItem
            href="/notifications"
            leading={<Bell className="size-4 text-foreground" aria-hidden />}
            title="Your notifications"
            subtitle="Replies to your posts and anything that needs you."
          />
        </MobileSection>

        <MobileSection title="The app">
          <MobileListItem
            href="/app"
            leading={<Smartphone className="size-4 text-foreground" aria-hidden />}
            title="Get the Android app"
          />
        </MobileSection>

        <div className="border-t-2 border-border pt-5">
          <form action={logout}>
            <LogoutButton />
          </form>
          <p className="mt-2 text-center text-caption text-muted-foreground">Your progress stays saved.</p>
        </div>
      </div>
    </MobilePage>
  );
}

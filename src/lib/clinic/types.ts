/**
 * Clinic types: the database rows (supabase/migrations_pending/2026_11_16_clinic.sql)
 * and the answer shapes shared with the app and the website (the Clinic* types
 * in src/lib/app-api/contract.ts, re-exported here so website code imports one place).
 */
export type {
  ClinicKind,
  ClinicBatch,
  ClinicDirection,
  ClinicScanReason,
  ClinicScanIdentifyBody,
  ClinicScanChoice,
  ClinicScanIdentify,
  ClinicScanConfirmBody,
  ClinicScanConfirm,
  ClinicMyStatus,
  ClinicSession,
  ClinicMySession,
  ClinicDay,
  ClinicToday,
  ClinicWeek,
  ClinicScanBody,
  ClinicScanResult,
  ClinicAttendanceSummary,
  ClinicMyAttendance,
  ClinicLeaveStatus,
  ClinicLeaveRequest,
  ClinicLeaveBalance,
  ClinicMyLeave,
  ClinicLeaveBody,
  ClinicEarlyLeaveBody,
  ClinicQuota,
  ClinicVisit,
  ClinicMyOpd,
  ClinicBatchBody,
  ClinicCaseLogBody,
  ClinicCohortRef,
  ClinicAdminOverview,
  ClinicSlot,
  ClinicSlotBody,
  ClinicApplyBody,
  ClinicApplyResult,
  ClinicPreviewBody,
  ClinicPreviewConflict,
  ClinicPreviewResult,
  ClinicSessionBody,
  ClinicSessionPatch,
  ClinicRemoveSessionResult,
  ClinicStopRepeatBody,
  ClinicStopRepeatResult,
  ClinicDayNoteBody,
  ClinicShowCode,
  ClinicAttendanceRow,
  ClinicLiveAttendance,
  ClinicManualMarkBody,
  ClinicLeaveQueue,
  ClinicLeaveDecisionBody,
  ClinicLeaveBulkBody,
  ClinicLeaveBulkResult,
  ClinicLeaveQueueDaysOff,
  ClinicLeaveQueueDaysOffFields,
  ClinicMyLeaveDaysOff,
  ClinicMyLeaveDaysOffFields,
  ClinicAllowanceRow,
  ClinicAllowances,
  ClinicAllowanceBody,
  ClinicAllowanceResult,
  ClinicSeats,
  ClinicOpdSettings,
  ClinicQuotaRow,
  ClinicQuotas,
  ClinicQuotaBody,
  ClinicExtraBody,
  ClinicAdminBatchBody,
  ClinicPlanEntry,
  ClinicPlanDay,
  ClinicPlan,
  ClinicGenerateBody,
  ClinicMoveBody,
  ClinicPublishBody,
  ClinicPublishResult,
  ClinicTrackerRow,
  ClinicTrackers,
  ClinicStudentDetail,
  ClinicRemindResult,
  ClinicTracking,
  ClinicTrackingState,
  ClinicTrackingBody,
  ClinicBulkMarkBody,
  ClinicOnTimeAllBody,
  ClinicBulkMarkResult,
  ClinicCheckOutAllBody,
  ClinicSessionAttendanceRow,
  ClinicSessionAttendanceList,
  ClinicAttendanceCsv,
} from "@/lib/app-api/contract";

/** Online attendance for in-person classes (20 Dec 2026). */
export type {
  ClinicOnlineStatus,
  ClinicOnlineSession,
  ClinicOnlineRequest,
  ClinicOnlineChoice,
  ClinicMyOnline,
  ClinicOnlineRequestBody,
  ClinicOnlineRequestResult,
  ClinicOnlineWithdrawResult,
  ClinicOnlineQueueRow,
  ClinicOnlineQueue,
  ClinicOnlineDecideBody,
  ClinicOnlineDecideResult,
  ClinicOnlineAssignBody,
  ClinicOnlineAssignResult,
  ClinicOnlineBatch,
  ClinicOnlineAssignOptions,
  ClinicOnlineUndoBody,
  ClinicOnlineUndoResult,
} from "@/lib/app-api/contract";

/** OPD extra / voluntary days. */
export type {
  ClinicOpdExtraStatus,
  ClinicOpdInterestStatus,
  ClinicOpdExtraSlot,
  ClinicOpdExtraSlotView,
  ClinicOpdExtra,
  ClinicOpdExtraWithView,
  ClinicOpdExtrasView,
  ClinicOpdExtraCreateBody,
  ClinicOpdExtraPatchBody,
  ClinicOpdAllocateBody,
  ClinicOpdReleaseBody,
  ClinicOpdDecideBody,
  ClinicMyOpdExtras,
  ClinicMyOpdExtraInterestBody,
  ClinicMyOpdExtraFields,
} from "@/lib/app-api/contract";

/** OPD preference rounds (round 13). */
export type {
  ClinicTimePref,
  ClinicRoundStatus,
  ClinicChangeKind,
  ClinicChangeRequest,
  ClinicRoundDay,
  ClinicMyRound,
  ClinicRoundPrefBody,
  ClinicChangeRequestBody,
  ClinicChatLinkBody,
  ClinicTodayRoundFields,
  ClinicMyOpdRoundFields,
  ClinicVisitRoundFields,
  ClinicMyTeamRoundFields,
  ClinicDayRequestRoundFields,
  ClinicDayDecisionRoundFields,
  ClinicTeamsModeFields,
  ClinicRoundAdminStatus,
  ClinicRoundPerson,
  ClinicRoundAdmin,
  ClinicRoundOpenBody,
  ClinicRoundPatchBody,
  ClinicRoundMakeBody,
  ClinicPlanReason,
  ClinicPlanStats,
  ClinicMakeupOption,
  ClinicRoundPreview,
  ClinicRoundPreviewEdit,
  ClinicRoundPublishBody,
  ClinicRoundPublishResult,
  ClinicRoundLiveEdit,
} from "@/lib/app-api/contract";

import type { ClinicBatch, ClinicKind, ClinicSort, ClinicSeats } from "@/lib/app-api/contract";

export const CLINIC_KINDS: readonly ClinicKind[] = ["opd_morning", "opd_evening", "class", "online_class", "early_class", "other"];
export const CLINIC_BATCHES: readonly ClinicBatch[] = ["morning", "evening"];

/* ------------------------------------------------------------- rows */

export type SlotRow = {
  id: string;
  cohort_ids: string[];
  weekday: number;
  start_time: string;
  end_time: string;
  kind: ClinicKind;
  title: string;
  place: string | null;
  online_link: string | null;
  compulsory: boolean;
  valid_from: string | null;
  valid_to: string | null;
  active: boolean;
  /** Discussion, Class or Role play, once chosen. Absent before 2026_12_27_live.sql. */
  sort?: ClinicSort | null;
  /** Days this slot never makes again (removed sessions). Absent before the 2026_12_13 clinic_skip_dates step. */
  skip_dates?: string[];
};

export type SessionRow = {
  id: string;
  cohort_ids: string[];
  slot_id: string | null;
  date: string;
  start_time: string;
  end_time: string;
  kind: ClinicKind;
  title: string;
  place: string | null;
  online_link: string | null;
  compulsory: boolean;
  status: "scheduled" | "cancelled";
  origin: "timetable" | "one_off";
  note: string | null;
  moved_from: string | null;
  sort?: ClinicSort | null;
  /** From 2027_01_02_session_recording.sql; not there before it runs. */
  recording_lesson_id?: string | null;
};

export type DayNoteRow = { id: string; cohort_id: string; date: string; note: string };

export type SecretRow = { session_id: string; secret: string; opened_by: string | null; opened_at: string };

export type AttendanceRow = {
  id: string;
  session_id: string;
  user_id: string;
  in_at: string | null;
  out_at: string | null;
  in_method: "qr" | "code" | "manual" | null;
  /** "tap": the Leave button (./session-leave.ts). */
  out_method: "qr" | "code" | "manual" | "tap" | null;
  note: string | null;
  marked_by: string | null;
  /** The Confirm press that made each mark (after supabase/migrations_pending/2026_11_21_attendance_confirm.sql). */
  in_attempt?: string | null;
  out_attempt?: string | null;
  /** In person (default) or online (after supabase/migrations_pending/2026_12_20_online_attendance.sql; absent before). */
  mode?: "in_person" | "online";
  /** The online mark that made this row (clinic_online_marks). */
  online_mark_id?: string | null;
};

export type AllowanceRow = { user_id: string; cohort_id: string; allowance: number };
export type AllowanceLogRow = { id: string; user_id: string; cohort_id: string; old_allowance: number | null; new_allowance: number; note: string | null; changed_by: string | null; created_at: string };

export type LeaveRow = {
  id: string;
  user_id: string;
  cohort_id: string;
  kind: "leave" | "early" | "missed";
  session_ids: string[];
  leave_at: string | null;
  reason: string | null;
  status: "pending" | "approved" | "rejected" | "cancelled";
  over_limit: boolean;
  assignment_id: string | null;
  decided_by: string | null;
  decided_at: string | null;
  decision_note: string | null;
  created_at: string;
};

export type OpdSettingsRow = {
  cohort_id: string;
  seats: ClinicSeats;
  cases_per_visit: number;
  start_date: string | null;
  end_date: string | null;
  late_minutes: number;
  holidays: string[];
  freeze_days: number;
  /** Attendance a certificate needs, percent (./attendance-min.ts; absent before 2026_12_23_attendance_min.sql). */
  attendance_min?: number;
  /** OPD present only with accepted papers or 0 cases (./papers-first.ts; absent before 2026_12_26_day_life.sql). */
  opd_papers_first?: boolean;
  /** The next ones: ./day-settings.ts (absent before 2026_12_26_server_day.sql). */
  reflections_on?: boolean;
  reflection_days?: number;
  reflections_from?: string | null;
  cert_needs_reflections?: boolean;
  ask_partner?: boolean;
};

export type OpdPrefRow = { user_id: string; cohort_id: string; batch: ClinicBatch; set_by: string | null };
export type QuotaRow = { user_id: string; cohort_id: string; base: number };
export type ExtraRow = { id: string; user_id: string; cohort_id: string; count: number; note: string | null; created_at: string };

export type AssignmentRow = {
  id: string;
  cohort_id: string;
  user_id: string;
  date: string;
  batch: ClinicBatch;
  state: "draft" | "published";
  source: "kept" | "new" | "moved";
  published_at: string | null;
  /** When the admin last reminded the student about this day's cases. Absent before 2026_12_29_opd_remind_once.sql. */
  reminded_at?: string | null;
  /** 'extra' for a voluntary extra day; absent on older rows (read as 'regular'). */
  kind?: "regular" | "extra";
  /** The extra opportunity this day came from (only when kind is 'extra'). */
  extra_id?: string | null;
};

export type CaseLogRow = { id: string; assignment_id: string; user_id: string; cohort_id: string; date: string; cases: number; absent: boolean; note: string | null };

export const DEFAULT_OPD_SETTINGS = (cohortId: string): OpdSettingsRow => ({
  cohort_id: cohortId,
  seats: {},
  cases_per_visit: 2,
  start_date: null,
  end_date: null,
  late_minutes: 10,
  holidays: [],
  freeze_days: 7,
});

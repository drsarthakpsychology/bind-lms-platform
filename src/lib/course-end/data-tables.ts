/**
 * What the "copy of my data" file holds, table by table: the table, the column
 * that says whose row it is, and the plain name of the part. Every read is
 * filtered by that column to the one student. Pure.
 */
export type DataTable = {
  table: string;
  title: string;
  /** The owner column (default user_id). "email" matches the account's own address. */
  col?: string;
  /** Columns that give a stable order for reading in pages (default id). */
  order?: string;
  /** Only these columns. */
  only?: readonly string[];
  /** Never these columns (on top of the ones ./data-copy.ts always leaves out). */
  not?: readonly string[];
  /** A long log: shortened to its newest rows when the whole file would be too big. */
  log?: string;
};
export type DataGroup = { title: string; tables: readonly DataTable[] };

const t = (table: string, title: string, more: Omit<DataTable, "table" | "title"> = {}): DataTable => ({ table, title, ...more });

export const DATA_GROUPS: readonly DataGroup[] = [
  {
    title: "About you",
    tables: [
      t("profiles", "Your account", { col: "id", only: ["name", "email", "mobile_number", "roll_number", "created_at", "expires_at", "alias", "title", "look", "conduct_accepted_at"] }),
      t("student_details", "Your details", { order: "user_id" }),
      t("enquiries", "Your request to join", { col: "email" }),
      t("link_form_submissions", "Forms you filled in", { col: "email" }),
      t("course_requests", "Your requests"),
      t("course_request_addresses", "The postal address you gave", { order: "request_id" }),
      t("call_bookings", "Calls you booked", { not: ["reminded_at", "client_id"] }),
      t("student_words", "Your own words about VIBHA", { not: ["rev", "decided_by", "decided_by_name"] }),
      t("parent_age_answers", "Under 18 when you joined", { order: "user_id", only: ["under_18", "turns_18", "updated_at"] }),
      t("parent_consents", "Your parent's signed yes", { only: ["relation", "signed_on", "came_as", "photos_ok", "recorded_at", "withdrawn_at"] }),
      t("app_deletion_requests", "Requests to delete your account"),
    ],
  },
  {
    title: "Your course",
    tables: [
      t("cohort_members", "Your batches", { order: "cohort_id" }),
      t("course_enrollments", "Your courses", { order: "course_id" }),
      t("progress", "Lectures watched", { order: "lesson_id" }),
      t("lesson_grants", "Lectures opened for you", { order: "lesson_id" }),
      t("attention_checks", "Lecture checks"),
      t("submissions", "Assignments you sent"),
      t("certificates", "Older certificates"),
      t("credentials", "Certificates and badges", { only: ["type", "kind", "title", "status", "credential_id", "student_name", "issued_at", "expires_at", "revoked_at", "revoke_reason"] }),
    ],
  },
  {
    title: "Clinic",
    tables: [
      t("clinic_attendance", "Attendance"),
      t("clinic_attendance_removed", "Attendance that was taken away"),
      t("clinic_online_marks", "Online"),
      t("clinic_online_requests", "Requests to attend online"),
      t("clinic_leave_requests", "Leave"),
      t("clinic_leave_allowances", "Leaves allowed", { order: "cohort_id" }),
      t("clinic_leave_allowance_log", "Changes to leaves allowed"),
      t("clinic_opd_students", "Your OPD choices", { order: "cohort_id" }),
      t("clinic_opd_prefs", "Morning or evening", { order: "cohort_id" }),
      t("clinic_opd_round_prefs", "Your answers for each OPD plan", { order: "round_id" }),
      t("clinic_opd_away", "Days you cannot come", { order: "date" }),
      t("clinic_opd_away_ranges", "OPD leave"),
      t("clinic_day_requests", "Requests to change a day"),
      t("clinic_travel", "Travel for your OPD days", { order: "day" }),
      t("clinic_day_taps", "Reached, left and running late on your OPD days", { order: "day", not: ["keys", "rev"] }),
      t("clinic_session_leaves", "Classes you left with the Leave button", { order: "session_id", only: ["left_at", "early", "reason", "decision", "decided_at"] }),
      t("clinic_leave_backs", "Times you pressed Leave and came back", { order: "left_at", only: ["left_at", "back_at"] }),
      t("clinic_session_joins", "Classes you opened online", { order: "session_id" }),
      // The words are about a patient, so only when it was written.
      t("clinic_reflections", "Reflections you wrote", { only: ["late", "written_at", "changed_at"] }),
      t("clinic_partner_asks", "Come alone or move too", { only: ["date", "batch", "answer", "answered_at"] }),
      t("clinic_session_answers", "Your answers after a session", { order: "session_id", only: ["answer", "skipped", "answered_at"] }),
      t("clinic_opd_assignments", "OPD days"),
      t("clinic_opd_extra_interests", "Extra OPD days you asked for", { order: "extra_id" }),
      t("clinic_team_members", "Your OPD team", { order: "cohort_id" }),
      t("clinic_phone_sharing", "When you saw that your team can see your number", { order: "user_id", only: ["told_at", "hidden_at"] }),
      t("clinic_team_updates", "Team updates you wrote", { col: "author_id", only: ["team_name", "body", "created_at", "edited_at", "removed_at"] }),
      t("clinic_team_replies", "Your replies to team updates", { col: "author_id", only: ["body", "created_at", "removed_at"] }),
      t("clinic_opd_round_invites", "OPD plans you were invited to", { order: "round_id", only: ["email", "added_at"] }),
      t("clinic_case_quotas", "OPD cases asked", { order: "cohort_id" }),
      t("clinic_case_extras", "Extra OPD cases"),
      // Counts and dates only. What was written about a patient stays out.
      t("clinic_case_logs", "OPD cases sent", { only: ["date", "cases", "absent", "source", "created_at", "updated_at"] }),
      t("clinic_case_records", "OPD case records", { only: ["case_date", "source", "completion", "verified_at", "paper_due_on", "created_at"] }),
      t("clinic_case_papers", "OPD case papers sent", { only: ["kind", "version", "status", "due_on", "late", "bytes", "uploaded_at", "reviewed_at"] }),
    ],
  },
  {
    title: "Study and practice",
    tables: [
      t("learn_progress", "Study progress", { order: "user_id" }),
      t("study_marks", "Bookmarks and notes", { order: "key" }),
      t("library_notes", "Library notes"),
      t("journal_entries", "Journal"),
      t("checkins", "Weekly check-ins"),
      t("supervision_entries", "Supervision hours"),
      t("competency_events", "Skills practised"),
      t("corpus_dictations", "Dictations"),
      t("answer_history", "Answers", { order: "item" }),
      t("written_answers", "Long and short answers you wrote", { order: "edited_at,item" }),
      t("answer_reviews", "Written answers sent for marking", { only: ["kind", "item", "n", "question", "points", "marks", "body", "own_ticks", "status", "ticks", "comment", "sent_at", "marked_at"], order: "sent_at" }),
      t("quiz_attempts", "Quiz answers"),
      t("prep_profile", "Exam practice: your goal", { order: "user_id" }),
      t("prep_answers", "Exam practice: answers", { order: "item" }),
      t("prep_mock_attempts", "Mock tests", { only: ["spec_id", "started_at", "submitted_at", "answers", "score", "max_score", "late"] }),
      t("prep_interview_sessions", "Interview practice"),
      t("prep_seen", "Exam practice: questions seen", { order: "item" }),
      t("placement", "Starting test", { order: "user_id" }),
      t("skill_state", "Your level in each topic", { order: "skill" }),
      t("review_cards", "Questions to repeat", { order: "item" }),
      t("card_reviews", "Card reviews"),
      t("confusions", "Topics you mixed up", { order: "chosen,correct" }),
      t("sct_attempts", "Judgement answers"),
      t("osce_attempts", "Station practice"),
      t("mse_attempts", "Mental state exam practice"),
      t("formulation_attempts", "Formulation practice"),
      t("formulation_wall_posts", "Formulations you shared", { col: "author_id" }),
      t("sim_sessions", "Patient practice"),
      t("sim_turns", "Patient practice: what was said"),
      t("sim_scores", "Patient practice: scores"),
      t("sim_interview_grades", "Patient practice: marks"),
      t("voice_sessions", "Voice practice"),
      t("voice_metrics", "Voice practice: numbers"),
      t("practice_chains", "Practice sets"),
      t("pair_messages", "Pair practice: your messages", { col: "sender_id" }),
      t("lab_runs", "Lab work"),
      t("daily_case_results", "Daily case"),
      t("blitz_results", "Quick quiz rounds"),
      t("sort_results", "Sorting rounds"),
      t("games2_results", "Game results"),
      t("games2_run_steps", "Game answers", { order: "run,step", log: "created_at" }),
      t("games2_team_members", "Game teams", { order: "team_id" }),
      t("games2_votes", "Game team votes", { order: "team_id,step" }),
      t("match_answers", "Duel answers", { order: "match_id,round" }),
      t("ratings", "Duel rating", { order: "user_id" }),
      t("xp_ledger", "Points"),
      t("hint_ledger", "Hints"),
      t("league_weeks", "Weekly league", { order: "week" }),
      t("weekly_points", "Points each week", { order: "week" }),
      t("weekly_points_v2", "Points each week, new way", { order: "week" }),
      t("answer_weeks", "Questions you had right each week", { order: "item" }),
      t("leaderboard_prefs", "Your name on the leaderboard", { order: "user_id" }),
      t("standing_snapshots", "Weekly standing"),
      t("streaks", "Streak"),
      t("streak_repairs", "Streak repairs", { order: "week" }),
      t("cohort_goal_progress", "Batch goals"),
      t("quest_progress", "Weekly tasks"),
      t("learn_events", "Study activity", { log: "created_at" }),
    ],
  },
  {
    title: "Messages",
    tables: [
      t("doubts", "Doubts you asked"),
      t("doubts_legacy", "Older doubts", { col: "student_id" }),
      t("doubt_replies", "Replies you wrote"),
      t("doubt_votes", "Replies you found useful", { order: "reply_id" }),
      t("wall_posts", "Class wall: posts", { col: "author_id" }),
      t("wall_replies", "Class wall: replies", { col: "author_id" }),
      t("wall_reactions", "Class wall: reactions", { col: "author_id" }),
      t("wall_reports", "Reports you made", { col: "reported_by", only: ["reason", "about", "status", "created_at"] }),
      t("notifications", "Notices we sent you", { only: ["type", "title", "body", "created_at", "read_at", "opened_at"], log: "created_at" }),
      // Never the text: older setup emails held a password.
      t("email_sends", "Emails we sent you", { only: ["recipient", "subject", "status", "sent_at", "created_at"], log: "created_at" }),
    ],
  },
  {
    title: "Your phone, visits and settings",
    tables: [
      t("app_devices", "Phones", { only: ["name", "platform", "app_version", "os_version", "active", "activated_at", "last_seen_at", "signed_out_at", "created_at"] }),
      t("app_device_changes", "Phone changes", { only: ["kind", "created_at"] }),
      t("app_notification_prefs", "Notification settings", { order: "user_id" }),
      t("app_reminder_prefs", "Reminder settings", { order: "user_id" }),
      t("access_blocks", "Parts switched off for you", { order: "feature" }),
      t("tip_dismissals", "Tips you closed", { order: "tip_id" }),
      t("psych_user_acknowledgements", "Medicine notes you accepted"),
      t("page_visits", "Pages you opened", { order: "entered_at,id", log: "entered_at" }),
    ],
  },
];

/** Said at the end of the file, so nobody thinks it holds more than it does. */
export const LEFT_OUT: readonly string[] = [
  "Passwords, sign-in keys and phone keys.",
  "OPD case papers and what was written about patients. These are patients' private details.",
  "The assignment files themselves. Their names are here, and you can open them on VIBHA.",
  "Your parent's name and phone number, and the scan of their signed yes. These are your parent's details.",
  "What other people wrote, such as replies from other students.",
  "Staff working notes, letter drafts and technical logs.",
];

/** Tables with a student's rows that are left out, each covered by a line above. The test keeps this list honest. */
export const LEFT_OUT_TABLES: readonly string[] = [
  // What the admin decided about missing papers, and that the first OPD text was shown.
  "clinic_paper_waits", "clinic_opd_first_seen",
  "credential_invites", "account_setup_tokens", "course_request_letters", "call_notes", // sign-in keys, letter drafts, the admin's own notes
  "app_push_tickets", "app_reminder_log", "doubt_followups", "ai_case_flags", // technical logs
  "journal_shares", "clinic_teams", "clinic_opd_pairs", // other people
  "clinic_opd_student_staff", "app_roles", "staff_permissions", "sct_panel_members", "master_login_events", // staff notes and staff rights
  "idempotency_keys", "learn_saves", "certificate_email_queue", "clinic_opd_email_sends", "clinic_opd_events", "module_access", // technical logs and switches
];

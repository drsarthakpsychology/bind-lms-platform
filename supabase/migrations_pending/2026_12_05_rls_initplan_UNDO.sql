-- Undo for 2026_12_05_rls_initplan.sql: puts every rule back as it was on 2026-12-05.
begin;

alter policy "access_blocks_admin_del" on public."access_blocks"
  using (is_super_admin());

alter policy "access_blocks_admin_ins" on public."access_blocks"
  with check (is_super_admin());

alter policy "access_blocks_admin_sel" on public."access_blocks"
  using (is_admin());

alter policy "access_blocks_admin_upd" on public."access_blocks"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "access_blocks_own" on public."access_blocks"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "account_setup_tokens_admin_all_del" on public."account_setup_tokens"
  using (is_super_admin());

alter policy "account_setup_tokens_admin_all_ins" on public."account_setup_tokens"
  with check (is_super_admin());

alter policy "account_setup_tokens_admin_all_sel" on public."account_setup_tokens"
  using (is_admin());

alter policy "account_setup_tokens_admin_all_upd" on public."account_setup_tokens"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "achievements_select_admin" on public."achievements"
  using (is_admin());

alter policy "achievements_write_super" on public."achievements"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "admin_audit_log_select_admin" on public."admin_audit_log"
  using (is_admin());

alter policy "ai_case_flags_select" on public."ai_case_flags"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "ai_cases_admin_select" on public."ai_cases"
  using (is_admin());

alter policy "ai_response_cache_admin_manage_del" on public."ai_response_cache"
  using (is_super_admin());

alter policy "ai_response_cache_admin_manage_ins" on public."ai_response_cache"
  with check (is_super_admin());

alter policy "ai_response_cache_admin_manage_sel" on public."ai_response_cache"
  using (is_admin());

alter policy "ai_response_cache_admin_manage_upd" on public."ai_response_cache"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "ai_usage_select_own_or_admin" on public."ai_usage_log"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "answer_history_own_insert" on public."answer_history"
  with check ((auth.uid() = user_id));

alter policy "answer_history_own_select" on public."answer_history"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "answer_history_own_update" on public."answer_history"
  using ((auth.uid() = user_id))
  with check ((auth.uid() = user_id));

alter policy "app_deletion_requests_admin_select" on public."app_deletion_requests"
  using ((EXISTS ( SELECT 1
   FROM profiles p
  WHERE ((p.id = ( SELECT auth.uid() AS uid)) AND (p.role = ANY (ARRAY['admin'::text, 'view_admin'::text]))))));

alter policy "app_deletion_requests_own_select" on public."app_deletion_requests"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "app_device_changes_admin_select" on public."app_device_changes"
  using (( SELECT is_admin() AS is_admin));

alter policy "app_device_changes_own_select" on public."app_device_changes"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "app_devices_admin_select" on public."app_devices"
  using (( SELECT is_admin() AS is_admin));

alter policy "app_devices_own_select" on public."app_devices"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "app_notification_prefs_admin_select" on public."app_notification_prefs"
  using (( SELECT is_admin() AS is_admin));

alter policy "app_notification_prefs_own_select" on public."app_notification_prefs"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "app_reminder_log_admin_select" on public."app_reminder_log"
  using (( SELECT is_admin() AS is_admin));

alter policy "app_reminder_prefs_admin_select" on public."app_reminder_prefs"
  using (( SELECT is_admin() AS is_admin));

alter policy "app_reminder_prefs_own_select" on public."app_reminder_prefs"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "app_roles_admin_all_del" on public."app_roles"
  using (is_super_admin());

alter policy "app_roles_admin_all_ins" on public."app_roles"
  with check (is_super_admin());

alter policy "app_roles_admin_all_sel" on public."app_roles"
  using (is_admin());

alter policy "app_roles_admin_all_upd" on public."app_roles"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "app_roles_select_own_or_admin" on public."app_roles"
  using (((user_id = auth.uid()) OR is_admin()));

alter policy "assignments_admin_manage_del" on public."assignments"
  using (is_super_admin());

alter policy "assignments_admin_manage_ins" on public."assignments"
  with check (is_super_admin());

alter policy "assignments_admin_manage_sel" on public."assignments"
  using (is_admin());

alter policy "assignments_admin_manage_upd" on public."assignments"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "assignments_select_published_and_enrolled" on public."assignments"
  using ((is_admin() OR ((EXISTS ( SELECT 1
   FROM (lessons l
     JOIN courses c ON ((c.id = l.course_id)))
  WHERE ((l.id = assignments.lesson_id) AND (c.is_published = true)))) AND (EXISTS ( SELECT 1
   FROM (lessons l2
     JOIN course_enrollments ce ON ((ce.course_id = l2.course_id)))
  WHERE ((l2.id = assignments.lesson_id) AND (ce.user_id = auth.uid())))) AND (is_published = true))));

alter policy "attention_checks_select" on public."attention_checks"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "blitz_results_own" on public."blitz_results"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "calibration_pairs_admin_all_del" on public."calibration_pairs"
  using (is_super_admin());

alter policy "calibration_pairs_admin_all_ins" on public."calibration_pairs"
  with check (is_super_admin());

alter policy "calibration_pairs_admin_all_sel" on public."calibration_pairs"
  using (is_admin());

alter policy "calibration_pairs_admin_all_upd" on public."calibration_pairs"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "card_reviews_insert_own" on public."card_reviews"
  with check ((auth.uid() = user_id));

alter policy "card_reviews_select_own_or_admin" on public."card_reviews"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "card_reviews_server_only_ins" on public."card_reviews"
  with check (is_super_admin());

alter policy "card_reviews_server_only_upd" on public."card_reviews"
  using (is_super_admin());

alter policy "card_reviews_update_own" on public."card_reviews"
  using ((auth.uid() = user_id));

alter policy "cards_admin_manage_del" on public."cards"
  using (is_super_admin());

alter policy "cards_admin_manage_ins" on public."cards"
  with check (is_super_admin());

alter policy "cards_admin_manage_sel" on public."cards"
  using (is_admin());

alter policy "cards_admin_manage_upd" on public."cards"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "cards_select_published" on public."cards"
  using ((((status = 'published'::text) AND (approved = true)) OR is_admin()));

alter policy "cert_email_queue_select_admin" on public."certificate_email_queue"
  using (is_admin());

alter policy "cert_email_queue_write_super" on public."certificate_email_queue"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "certificates_admin_all_del" on public."certificates"
  using (is_super_admin());

alter policy "certificates_admin_all_ins" on public."certificates"
  with check (is_super_admin());

alter policy "certificates_admin_all_sel" on public."certificates"
  using (is_admin());

alter policy "certificates_admin_all_upd" on public."certificates"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "certificates_select_own" on public."certificates"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "checkins_insert_own" on public."checkins"
  with check ((auth.uid() = user_id));

alter policy "checkins_select_own" on public."checkins"
  using ((auth.uid() = user_id));

alter policy "checkins_update_own" on public."checkins"
  using ((auth.uid() = user_id))
  with check ((auth.uid() = user_id));

alter policy "clinic_attendance_admin_select" on public."clinic_attendance"
  using (is_admin());

alter policy "clinic_attendance_own_select" on public."clinic_attendance"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "clinic_attendance_super_write" on public."clinic_attendance"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_case_extras_admin_select" on public."clinic_case_extras"
  using (is_admin());

alter policy "clinic_case_extras_own_select" on public."clinic_case_extras"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "clinic_case_extras_super_write" on public."clinic_case_extras"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_case_logs_admin_select" on public."clinic_case_logs"
  using (is_admin());

alter policy "clinic_case_logs_own_select" on public."clinic_case_logs"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "clinic_case_logs_super_write" on public."clinic_case_logs"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_case_quotas_admin_select" on public."clinic_case_quotas"
  using (is_admin());

alter policy "clinic_case_quotas_own_select" on public."clinic_case_quotas"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "clinic_case_quotas_super_write" on public."clinic_case_quotas"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_day_notes_admin_select" on public."clinic_day_notes"
  using (is_admin());

alter policy "clinic_day_notes_member_select" on public."clinic_day_notes"
  using ((EXISTS ( SELECT 1
   FROM cohort_members m
  WHERE ((m.user_id = ( SELECT auth.uid() AS uid)) AND (m.cohort_id = clinic_day_notes.cohort_id)))));

alter policy "clinic_day_notes_super_write" on public."clinic_day_notes"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_leave_allowance_log_admin_select" on public."clinic_leave_allowance_log"
  using (is_admin());

alter policy "clinic_leave_allowance_log_own_select" on public."clinic_leave_allowance_log"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "clinic_leave_allowance_log_super_write" on public."clinic_leave_allowance_log"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_leave_allowances_admin_select" on public."clinic_leave_allowances"
  using (is_admin());

alter policy "clinic_leave_allowances_own_select" on public."clinic_leave_allowances"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "clinic_leave_allowances_super_write" on public."clinic_leave_allowances"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_leave_requests_admin_select" on public."clinic_leave_requests"
  using (is_admin());

alter policy "clinic_leave_requests_own_select" on public."clinic_leave_requests"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "clinic_leave_requests_super_write" on public."clinic_leave_requests"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_opd_assignments_admin_select" on public."clinic_opd_assignments"
  using (is_admin());

alter policy "clinic_opd_assignments_own_select" on public."clinic_opd_assignments"
  using (((( SELECT auth.uid() AS uid) = user_id) AND (state = 'published'::text)));

alter policy "clinic_opd_assignments_super_write" on public."clinic_opd_assignments"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_opd_prefs_admin_select" on public."clinic_opd_prefs"
  using (is_admin());

alter policy "clinic_opd_prefs_own_select" on public."clinic_opd_prefs"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "clinic_opd_prefs_super_write" on public."clinic_opd_prefs"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_opd_settings_admin_select" on public."clinic_opd_settings"
  using (is_admin());

alter policy "clinic_opd_settings_member_select" on public."clinic_opd_settings"
  using ((EXISTS ( SELECT 1
   FROM cohort_members m
  WHERE ((m.user_id = ( SELECT auth.uid() AS uid)) AND (m.cohort_id = clinic_opd_settings.cohort_id)))));

alter policy "clinic_opd_settings_super_write" on public."clinic_opd_settings"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_sessions_admin_select" on public."clinic_sessions"
  using (is_admin());

alter policy "clinic_sessions_member_select" on public."clinic_sessions"
  using ((EXISTS ( SELECT 1
   FROM cohort_members m
  WHERE ((m.user_id = ( SELECT auth.uid() AS uid)) AND (m.cohort_id = ANY (clinic_sessions.cohort_ids))))));

alter policy "clinic_sessions_super_write" on public."clinic_sessions"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "clinic_timetable_slots_admin_select" on public."clinic_timetable_slots"
  using (is_admin());

alter policy "clinic_timetable_slots_member_select" on public."clinic_timetable_slots"
  using ((EXISTS ( SELECT 1
   FROM cohort_members m
  WHERE ((m.user_id = ( SELECT auth.uid() AS uid)) AND (m.cohort_id = ANY (clinic_timetable_slots.cohort_ids))))));

alter policy "clinic_timetable_slots_super_write" on public."clinic_timetable_slots"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "cohort_goal_progress_select_own_or_admin" on public."cohort_goal_progress"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "cohort_goals_admin_manage_del" on public."cohort_goals"
  using (is_super_admin());

alter policy "cohort_goals_admin_manage_ins" on public."cohort_goals"
  with check (is_super_admin());

alter policy "cohort_goals_admin_manage_sel" on public."cohort_goals"
  using (is_admin());

alter policy "cohort_goals_admin_manage_upd" on public."cohort_goals"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "cohort_members_admin_del" on public."cohort_members"
  using (is_super_admin());

alter policy "cohort_members_admin_ins" on public."cohort_members"
  with check (is_super_admin());

alter policy "cohort_members_admin_sel" on public."cohort_members"
  using (is_admin());

alter policy "cohort_members_admin_upd" on public."cohort_members"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "cohort_members_own" on public."cohort_members"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "cohorts_admin_del" on public."cohorts"
  using (is_super_admin());

alter policy "cohorts_admin_ins" on public."cohorts"
  with check (is_super_admin());

alter policy "cohorts_admin_sel" on public."cohorts"
  using (is_admin());

alter policy "cohorts_admin_upd" on public."cohorts"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "competencies_admin_manage_del" on public."competencies"
  using (is_super_admin());

alter policy "competencies_admin_manage_ins" on public."competencies"
  with check (is_super_admin());

alter policy "competencies_admin_manage_sel" on public."competencies"
  using (is_admin());

alter policy "competencies_admin_manage_upd" on public."competencies"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "competency_events_insert_own" on public."competency_events"
  with check ((auth.uid() = user_id));

alter policy "competency_events_select_own_or_admin" on public."competency_events"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "competency_events_server_only_ins" on public."competency_events"
  with check (is_super_admin());

alter policy "competency_events_server_only_upd" on public."competency_events"
  using (is_super_admin());

alter policy "confusions_own_select" on public."confusions"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "corpus_admin_manage_chunks_del" on public."corpus_chunks"
  using (is_super_admin());

alter policy "corpus_admin_manage_chunks_ins" on public."corpus_chunks"
  with check (is_super_admin());

alter policy "corpus_admin_manage_chunks_sel" on public."corpus_chunks"
  using (is_admin());

alter policy "corpus_admin_manage_chunks_upd" on public."corpus_chunks"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "corpus_dictations_insert_own" on public."corpus_dictations"
  with check ((user_id = auth.uid()));

alter policy "corpus_dictations_select_own_or_admin" on public."corpus_dictations"
  using (((user_id = auth.uid()) OR (EXISTS ( SELECT 1
   FROM profiles p
  WHERE ((p.id = auth.uid()) AND (p.role = 'admin'::text))))));

alter policy "corpus_dictations_update_own_or_admin" on public."corpus_dictations"
  using (((user_id = auth.uid()) OR (EXISTS ( SELECT 1
   FROM profiles p
  WHERE ((p.id = auth.uid()) AND (p.role = 'admin'::text))))));

alter policy "corpus_admin_manage_docs_del" on public."corpus_documents"
  using (is_super_admin());

alter policy "corpus_admin_manage_docs_ins" on public."corpus_documents"
  with check (is_super_admin());

alter policy "corpus_admin_manage_docs_sel" on public."corpus_documents"
  using (is_admin());

alter policy "corpus_admin_manage_docs_upd" on public."corpus_documents"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "corpus_admin_manage_del" on public."corpus_sources"
  using (is_super_admin());

alter policy "corpus_admin_manage_ins" on public."corpus_sources"
  with check (is_super_admin());

alter policy "corpus_admin_manage_sel" on public."corpus_sources"
  using (is_admin());

alter policy "corpus_admin_manage_upd" on public."corpus_sources"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "enrollments_admin_manage_del" on public."course_enrollments"
  using (is_super_admin());

alter policy "enrollments_admin_manage_ins" on public."course_enrollments"
  with check (is_super_admin());

alter policy "enrollments_admin_manage_sel" on public."course_enrollments"
  using (is_admin());

alter policy "enrollments_admin_manage_upd" on public."course_enrollments"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "enrollments_select_own" on public."course_enrollments"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "courses_admin_manage_del" on public."courses"
  using (is_super_admin());

alter policy "courses_admin_manage_ins" on public."courses"
  with check (is_super_admin());

alter policy "courses_admin_manage_sel" on public."courses"
  using (is_admin());

alter policy "courses_admin_manage_upd" on public."courses"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "courses_select_published_or_admin" on public."courses"
  using (((is_published = true) OR is_admin()));

alter policy "credential_invites_admin_all_del" on public."credential_invites"
  using (is_super_admin());

alter policy "credential_invites_admin_all_ins" on public."credential_invites"
  with check (is_super_admin());

alter policy "credential_invites_admin_all_sel" on public."credential_invites"
  using (is_admin());

alter policy "credential_invites_admin_all_upd" on public."credential_invites"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "credentials_select_own_or_admin" on public."credentials"
  using (((auth.uid() = user_id) OR is_admin() OR ((recipient_email IS NOT NULL) AND (lower(recipient_email) = lower(COALESCE((auth.jwt() ->> 'email'::text), ''::text))))));

alter policy "credentials_write_super" on public."credentials"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "crm_activities_admin_all_del" on public."crm_activities"
  using (is_super_admin());

alter policy "crm_activities_admin_all_ins" on public."crm_activities"
  with check (is_super_admin());

alter policy "crm_activities_admin_all_sel" on public."crm_activities"
  using (is_admin());

alter policy "crm_activities_admin_all_upd" on public."crm_activities"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "crm_contacts_admin_all_del" on public."crm_contacts"
  using (is_super_admin());

alter policy "crm_contacts_admin_all_ins" on public."crm_contacts"
  with check (is_super_admin());

alter policy "crm_contacts_admin_all_sel" on public."crm_contacts"
  using (is_admin());

alter policy "crm_contacts_admin_all_upd" on public."crm_contacts"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "daily_case_results_own" on public."daily_case_results"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "doubt_replies_admin_del" on public."doubt_replies"
  using (is_super_admin());

alter policy "doubt_replies_admin_ins" on public."doubt_replies"
  with check (is_super_admin());

alter policy "doubt_replies_admin_sel" on public."doubt_replies"
  using (is_admin());

alter policy "doubt_replies_admin_upd" on public."doubt_replies"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "doubt_replies_own" on public."doubt_replies"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "doubt_votes_own" on public."doubt_votes"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "doubts_admin_del" on public."doubts"
  using (is_super_admin());

alter policy "doubts_admin_ins" on public."doubts"
  with check (is_super_admin());

alter policy "doubts_admin_sel" on public."doubts"
  using (is_admin());

alter policy "doubts_admin_upd" on public."doubts"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "doubts_own" on public."doubts"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "doubts_admin_all_del" on public."doubts_legacy"
  using (is_super_admin());

alter policy "doubts_admin_all_ins" on public."doubts_legacy"
  with check (is_super_admin());

alter policy "doubts_admin_all_sel" on public."doubts_legacy"
  using (is_admin());

alter policy "doubts_admin_all_upd" on public."doubts_legacy"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "doubts_student_insert_own" on public."doubts_legacy"
  with check ((student_id = auth.uid()));

alter policy "doubts_student_select_own" on public."doubts_legacy"
  using ((student_id = auth.uid()));

alter policy "email_inbound_admin_all_del" on public."email_inbound"
  using (is_super_admin());

alter policy "email_inbound_admin_all_ins" on public."email_inbound"
  with check (is_super_admin());

alter policy "email_inbound_admin_all_sel" on public."email_inbound"
  using (is_admin());

alter policy "email_inbound_admin_all_upd" on public."email_inbound"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "email_sends_admin_all_del" on public."email_sends"
  using (is_super_admin());

alter policy "email_sends_admin_all_ins" on public."email_sends"
  with check (is_super_admin());

alter policy "email_sends_admin_all_sel" on public."email_sends"
  using (is_admin());

alter policy "email_sends_admin_all_upd" on public."email_sends"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "enquiries_admin_select" on public."enquiries"
  using (is_admin());

alter policy "feature_flags_admin_manage_del" on public."feature_flags"
  using (is_super_admin());

alter policy "feature_flags_admin_manage_ins" on public."feature_flags"
  with check (is_super_admin());

alter policy "feature_flags_admin_manage_sel" on public."feature_flags"
  using (is_admin());

alter policy "feature_flags_admin_manage_upd" on public."feature_flags"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "feature_flags_select_enabled" on public."feature_flags"
  using (((enabled = true) OR is_admin()));

alter policy "formulation_attempts_insert_own" on public."formulation_attempts"
  with check ((auth.uid() = user_id));

alter policy "formulation_attempts_select_own_or_admin" on public."formulation_attempts"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "formulation_attempts_server_only_ins" on public."formulation_attempts"
  with check (is_super_admin());

alter policy "formulation_attempts_server_only_upd" on public."formulation_attempts"
  using (is_super_admin());

alter policy "formulation_cases_admin_manage_del" on public."formulation_cases"
  using (is_super_admin());

alter policy "formulation_cases_admin_manage_ins" on public."formulation_cases"
  with check (is_super_admin());

alter policy "formulation_cases_admin_manage_sel" on public."formulation_cases"
  using (is_admin());

alter policy "formulation_cases_admin_manage_upd" on public."formulation_cases"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "formulation_cases_select_published" on public."formulation_cases"
  using (((status = 'published'::text) OR is_admin()));

alter policy "formulation_wall_admin_manage_del" on public."formulation_wall_posts"
  using (is_super_admin());

alter policy "formulation_wall_admin_manage_ins" on public."formulation_wall_posts"
  with check (is_super_admin());

alter policy "formulation_wall_admin_manage_sel" on public."formulation_wall_posts"
  using (is_admin());

alter policy "formulation_wall_admin_manage_upd" on public."formulation_wall_posts"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "formulation_wall_insert_own" on public."formulation_wall_posts"
  with check ((auth.uid() = author_id));

alter policy "games2_results_own_select" on public."games2_results"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "games2_team_members_own_select" on public."games2_team_members"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "games2_teams_member_select" on public."games2_teams"
  using ((is_admin() OR (EXISTS ( SELECT 1
   FROM games2_team_members m
  WHERE ((m.team_id = games2_teams.id) AND (m.user_id = auth.uid()))))));

alter policy "games2_votes_own_select" on public."games2_votes"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "hint_ledger_select_own" on public."hint_ledger"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "idioms_admin_manage_del" on public."idioms"
  using (is_super_admin());

alter policy "idioms_admin_manage_ins" on public."idioms"
  with check (is_super_admin());

alter policy "idioms_admin_manage_sel" on public."idioms"
  using (is_admin());

alter policy "idioms_admin_manage_upd" on public."idioms"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "idioms_select_approved_or_admin" on public."idioms"
  using (((approved = true) OR is_admin()));

alter policy "infra_snapshots_admin_all_del" on public."infra_snapshots"
  using (is_super_admin());

alter policy "infra_snapshots_admin_all_ins" on public."infra_snapshots"
  with check (is_super_admin());

alter policy "infra_snapshots_admin_all_sel" on public."infra_snapshots"
  using (is_admin());

alter policy "infra_snapshots_admin_all_upd" on public."infra_snapshots"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "item_stats_signed_in_select" on public."item_stats"
  using ((auth.uid() IS NOT NULL));

alter policy "journal_entries_owner_only" on public."journal_entries"
  using ((auth.uid() = user_id))
  with check ((auth.uid() = user_id));

alter policy "journal_shares_owner_only" on public."journal_shares"
  using ((auth.uid() = shared_by))
  with check ((auth.uid() = shared_by));

alter policy "knowledge_chunk_concepts_admin_manage_del" on public."knowledge_chunk_concepts"
  using (is_super_admin());

alter policy "knowledge_chunk_concepts_admin_manage_ins" on public."knowledge_chunk_concepts"
  with check (is_super_admin());

alter policy "knowledge_chunk_concepts_admin_manage_sel" on public."knowledge_chunk_concepts"
  using (is_admin());

alter policy "knowledge_chunk_concepts_admin_manage_upd" on public."knowledge_chunk_concepts"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "knowledge_concepts_admin_manage_del" on public."knowledge_concepts"
  using (is_super_admin());

alter policy "knowledge_concepts_admin_manage_ins" on public."knowledge_concepts"
  with check (is_super_admin());

alter policy "knowledge_concepts_admin_manage_sel" on public."knowledge_concepts"
  using (is_admin());

alter policy "knowledge_concepts_admin_manage_upd" on public."knowledge_concepts"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "league_weeks_select_own" on public."league_weeks"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "learn_events_own_select" on public."learn_events"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "learn_progress_own_select" on public."learn_progress"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "lesson_cohorts_admin_del" on public."lesson_cohorts"
  using (is_super_admin());

alter policy "lesson_cohorts_admin_ins" on public."lesson_cohorts"
  with check (is_super_admin());

alter policy "lesson_cohorts_admin_sel" on public."lesson_cohorts"
  using (is_admin());

alter policy "lesson_cohorts_admin_upd" on public."lesson_cohorts"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "lesson_grants_admin_del" on public."lesson_grants"
  using (is_super_admin());

alter policy "lesson_grants_admin_ins" on public."lesson_grants"
  with check (is_super_admin());

alter policy "lesson_grants_admin_sel" on public."lesson_grants"
  using (is_admin());

alter policy "lesson_grants_admin_upd" on public."lesson_grants"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "lesson_grants_own" on public."lesson_grants"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "lesson_transcripts_admin_manage_del" on public."lesson_transcripts"
  using (is_super_admin());

alter policy "lesson_transcripts_admin_manage_ins" on public."lesson_transcripts"
  with check (is_super_admin());

alter policy "lesson_transcripts_admin_manage_sel" on public."lesson_transcripts"
  using (is_admin());

alter policy "lesson_transcripts_admin_manage_upd" on public."lesson_transcripts"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "lesson_transcripts_select_admin_or_published" on public."lesson_transcripts"
  using ((is_admin() OR (EXISTS ( SELECT 1
   FROM (lessons l
     JOIN courses c ON ((c.id = l.course_id)))
  WHERE ((l.id = lesson_transcripts.lesson_id) AND (c.is_published = true))))));

alter policy "lessons_admin_manage_del" on public."lessons"
  using (is_super_admin());

alter policy "lessons_admin_manage_ins" on public."lessons"
  with check (is_super_admin());

alter policy "lessons_admin_manage_sel" on public."lessons"
  using (is_admin());

alter policy "lessons_admin_manage_upd" on public."lessons"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "lessons_select_via_course" on public."lessons"
  using ((is_admin() OR (EXISTS ( SELECT 1
   FROM courses c
  WHERE ((c.id = lessons.course_id) AND (c.is_published = true))))));

alter policy "library_notes_admin_all_del" on public."library_notes"
  using (is_super_admin());

alter policy "library_notes_admin_all_ins" on public."library_notes"
  with check (is_super_admin());

alter policy "library_notes_admin_all_sel" on public."library_notes"
  using (is_admin());

alter policy "library_notes_admin_all_upd" on public."library_notes"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "library_notes_insert_own" on public."library_notes"
  with check ((auth.uid() = user_id));

alter policy "library_notes_select_own" on public."library_notes"
  using ((auth.uid() = user_id));

alter policy "library_notes_update_own" on public."library_notes"
  using ((auth.uid() = user_id))
  with check ((auth.uid() = user_id));

alter policy "match_answers_own" on public."match_answers"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "matches_players" on public."matches"
  using (((auth.uid() = p1) OR (auth.uid() = p2) OR is_admin()));

alter policy "materials_admin_manage_del" on public."materials"
  using (is_super_admin());

alter policy "materials_admin_manage_ins" on public."materials"
  with check (is_super_admin());

alter policy "materials_admin_manage_sel" on public."materials"
  using (is_admin());

alter policy "materials_admin_manage_upd" on public."materials"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "materials_select_published_and_enrolled" on public."materials"
  using ((is_admin() OR ((EXISTS ( SELECT 1
   FROM courses c
  WHERE ((c.id = materials.course_id) AND (c.is_published = true)))) AND (EXISTS ( SELECT 1
   FROM course_enrollments ce
  WHERE ((ce.course_id = materials.course_id) AND (ce.user_id = auth.uid())))))));

alter policy "media_assets_admin_all_del" on public."media_assets"
  using (is_super_admin());

alter policy "media_assets_admin_all_ins" on public."media_assets"
  with check (is_super_admin());

alter policy "media_assets_admin_all_sel" on public."media_assets"
  using (is_admin());

alter policy "media_assets_admin_all_upd" on public."media_assets"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "module_access_admin_manage_del" on public."module_access"
  using (is_super_admin());

alter policy "module_access_admin_manage_ins" on public."module_access"
  with check (is_super_admin());

alter policy "module_access_admin_manage_sel" on public."module_access"
  using (is_admin());

alter policy "module_access_admin_manage_upd" on public."module_access"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "module_access_select_own_or_admin" on public."module_access"
  using (((auth.uid() = student_id) OR (scope = 'cohort'::text) OR is_admin()));

alter policy "module_items_admin_manage_del" on public."module_items"
  using (is_super_admin());

alter policy "module_items_admin_manage_ins" on public."module_items"
  with check (is_super_admin());

alter policy "module_items_admin_manage_sel" on public."module_items"
  using (is_admin());

alter policy "module_items_admin_manage_upd" on public."module_items"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "module_items_select_with_module" on public."module_items"
  using (((EXISTS ( SELECT 1
   FROM modules m
  WHERE ((m.id = module_items.module_id) AND ((m.state = 'published'::text) AND ((m.release_at IS NULL) OR (m.release_at <= now())))))) OR is_admin()));

alter policy "modules_admin_manage_del" on public."modules"
  using (is_super_admin());

alter policy "modules_admin_manage_ins" on public."modules"
  with check (is_super_admin());

alter policy "modules_admin_manage_sel" on public."modules"
  using (is_admin());

alter policy "modules_admin_manage_upd" on public."modules"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "modules_select_visible" on public."modules"
  using ((((state = 'published'::text) AND ((release_at IS NULL) OR (release_at <= now()))) OR is_admin()));

alter policy "mse_attempts_insert_own" on public."mse_attempts"
  with check ((auth.uid() = user_id));

alter policy "mse_attempts_select_own_or_admin" on public."mse_attempts"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "mse_attempts_server_only_ins" on public."mse_attempts"
  with check (is_super_admin());

alter policy "mse_attempts_server_only_upd" on public."mse_attempts"
  using (is_super_admin());

alter policy "mse_codings_admin_all_del" on public."mse_expert_codings"
  using (is_super_admin());

alter policy "mse_codings_admin_all_ins" on public."mse_expert_codings"
  with check (is_super_admin());

alter policy "mse_codings_admin_all_sel" on public."mse_expert_codings"
  using (is_admin());

alter policy "mse_codings_admin_all_upd" on public."mse_expert_codings"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "mse_stimuli_admin_manage_del" on public."mse_stimuli"
  using (is_super_admin());

alter policy "mse_stimuli_admin_manage_ins" on public."mse_stimuli"
  with check (is_super_admin());

alter policy "mse_stimuli_admin_manage_sel" on public."mse_stimuli"
  using (is_admin());

alter policy "mse_stimuli_admin_manage_upd" on public."mse_stimuli"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "mse_stimuli_select_published" on public."mse_stimuli"
  using (((status = 'published'::text) OR is_admin()));

alter policy "notifications_admin_select" on public."notifications"
  using (is_admin());

alter policy "notifications_select_own" on public."notifications"
  using ((auth.uid() = user_id));

alter policy "notifications_update_own" on public."notifications"
  using ((auth.uid() = user_id))
  with check ((auth.uid() = user_id));

alter policy "osce_attempts_insert_own" on public."osce_attempts"
  with check ((auth.uid() = user_id));

alter policy "osce_attempts_select_own_or_admin" on public."osce_attempts"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "osce_attempts_server_only_ins" on public."osce_attempts"
  with check (is_super_admin());

alter policy "osce_attempts_server_only_upd" on public."osce_attempts"
  using (is_super_admin());

alter policy "osce_stations_admin_manage_del" on public."osce_stations"
  using (is_super_admin());

alter policy "osce_stations_admin_manage_ins" on public."osce_stations"
  with check (is_super_admin());

alter policy "osce_stations_admin_manage_sel" on public."osce_stations"
  using (is_admin());

alter policy "osce_stations_admin_manage_upd" on public."osce_stations"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "osce_stations_select_published" on public."osce_stations"
  using (((status = 'published'::text) OR is_admin()));

alter policy "page_visits_insert_own" on public."page_visits"
  with check ((auth.uid() = user_id));

alter policy "page_visits_select_admin" on public."page_visits"
  using (is_admin());

alter policy "pair_messages_insert_participant" on public."pair_messages"
  with check (((EXISTS ( SELECT 1
   FROM pair_sessions ps
  WHERE ((ps.id = pair_messages.session_id) AND ((auth.uid() = ps.student_a) OR (auth.uid() = ps.student_b))))) AND (auth.uid() = sender_id)));

alter policy "pair_messages_select_participant_or_admin" on public."pair_messages"
  using (((EXISTS ( SELECT 1
   FROM pair_sessions ps
  WHERE ((ps.id = pair_messages.session_id) AND ((auth.uid() = ps.student_a) OR (auth.uid() = ps.student_b))))) OR is_admin()));

alter policy "pair_sessions_insert_participant" on public."pair_sessions"
  with check (((auth.uid() = student_a) OR (auth.uid() = student_b)));

alter policy "pair_sessions_select_participant_or_admin" on public."pair_sessions"
  using (((auth.uid() = student_a) OR (auth.uid() = student_b) OR is_admin()));

alter policy "placement_own_select" on public."placement"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "practice_chains_insert_own" on public."practice_chains"
  with check ((auth.uid() = user_id));

alter policy "practice_chains_select_own_or_admin" on public."practice_chains"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "practice_chains_update_own_or_admin" on public."practice_chains"
  using (((auth.uid() = user_id) OR is_super_admin()));

alter policy "prep_answers_own_select" on public."prep_answers"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "prep_interview_sessions_own_select" on public."prep_interview_sessions"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "prep_mock_attempts_own_select" on public."prep_mock_attempts"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "prep_profile_own_select" on public."prep_profile"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "prep_seen_own_select" on public."prep_seen"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "profiles_delete_admin_only" on public."profiles"
  using (is_super_admin());

alter policy "profiles_insert_admin_only" on public."profiles"
  with check (is_super_admin());

alter policy "profiles_select_own_or_admin" on public."profiles"
  using (((( SELECT auth.uid() AS uid) = id) OR is_admin()));

alter policy "profiles_update_own_or_admin" on public."profiles"
  using (((auth.uid() = id) OR is_super_admin()))
  with check ((is_super_admin() OR ((auth.uid() = id) AND (role <> ALL (ARRAY['admin'::text, 'view_admin'::text])))));

alter policy "progress_own_or_admin_select" on public."progress"
  using (((( SELECT auth.uid() AS uid) = user_id) OR is_admin()));

alter policy "provider_health_admin_all_del" on public."provider_health"
  using (is_super_admin());

alter policy "provider_health_admin_all_ins" on public."provider_health"
  with check (is_super_admin());

alter policy "provider_health_admin_all_sel" on public."provider_health"
  using (is_admin());

alter policy "provider_health_admin_all_upd" on public."provider_health"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_cf_admin_all_del" on public."psych_case_format_notes"
  using (is_super_admin());

alter policy "psych_cf_admin_all_ins" on public."psych_case_format_notes"
  with check (is_super_admin());

alter policy "psych_cf_admin_all_sel" on public."psych_case_format_notes"
  using (is_admin());

alter policy "psych_cf_admin_all_upd" on public."psych_case_format_notes"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_cf_select_pub_or_admin" on public."psych_case_format_notes"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_cv_admin_all_del" on public."psych_case_vignettes"
  using (is_super_admin());

alter policy "psych_cv_admin_all_ins" on public."psych_case_vignettes"
  with check (is_super_admin());

alter policy "psych_cv_admin_all_sel" on public."psych_case_vignettes"
  using (is_admin());

alter policy "psych_cv_admin_all_upd" on public."psych_case_vignettes"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_cv_select_pub_or_admin" on public."psych_case_vignettes"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_pearls_admin_all_del" on public."psych_clinical_pearls"
  using (is_super_admin());

alter policy "psych_pearls_admin_all_ins" on public."psych_clinical_pearls"
  with check (is_super_admin());

alter policy "psych_pearls_admin_all_sel" on public."psych_clinical_pearls"
  using (is_admin());

alter policy "psych_pearls_admin_all_upd" on public."psych_clinical_pearls"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_pearls_select_pub_or_admin" on public."psych_clinical_pearls"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_comorbidity_notes_admin_all_del" on public."psych_comorbidity_notes"
  using (is_super_admin());

alter policy "psych_comorbidity_notes_admin_all_ins" on public."psych_comorbidity_notes"
  with check (is_super_admin());

alter policy "psych_comorbidity_notes_admin_all_sel" on public."psych_comorbidity_notes"
  using (is_admin());

alter policy "psych_comorbidity_notes_admin_all_upd" on public."psych_comorbidity_notes"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_comorbidity_notes_select_pub_or_admin" on public."psych_comorbidity_notes"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_conditions_admin_all_del" on public."psych_conditions"
  using (is_super_admin());

alter policy "psych_conditions_admin_all_ins" on public."psych_conditions"
  with check (is_super_admin());

alter policy "psych_conditions_admin_all_sel" on public."psych_conditions"
  using (is_admin());

alter policy "psych_conditions_admin_all_upd" on public."psych_conditions"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_dose_bands_admin_all_del" on public."psych_dose_bands"
  using (is_super_admin());

alter policy "psych_dose_bands_admin_all_ins" on public."psych_dose_bands"
  with check (is_super_admin());

alter policy "psych_dose_bands_admin_all_sel" on public."psych_dose_bands"
  using (is_admin());

alter policy "psych_dose_bands_admin_all_upd" on public."psych_dose_bands"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_dose_bands_review_admin" on public."psych_dose_bands"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_dose_bands_select_published_or_admin" on public."psych_dose_bands"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_dose_ranges_admin_all_del" on public."psych_dose_ranges"
  using (is_super_admin());

alter policy "psych_dose_ranges_admin_all_ins" on public."psych_dose_ranges"
  with check (is_super_admin());

alter policy "psych_dose_ranges_admin_all_sel" on public."psych_dose_ranges"
  using (is_admin());

alter policy "psych_dose_ranges_admin_all_upd" on public."psych_dose_ranges"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_dose_ranges_review_admin" on public."psych_dose_ranges"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_dose_ranges_select_published_or_admin" on public."psych_dose_ranges"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_drug_fields_admin_all_del" on public."psych_drug_fields"
  using (is_super_admin());

alter policy "psych_drug_fields_admin_all_ins" on public."psych_drug_fields"
  with check (is_super_admin());

alter policy "psych_drug_fields_admin_all_sel" on public."psych_drug_fields"
  using (is_admin());

alter policy "psych_drug_fields_admin_all_upd" on public."psych_drug_fields"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_drug_fields_review_admin" on public."psych_drug_fields"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_drug_fields_select_published_or_admin" on public."psych_drug_fields"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_drug_links_admin_all_del" on public."psych_drug_links"
  using (is_super_admin());

alter policy "psych_drug_links_admin_all_ins" on public."psych_drug_links"
  with check (is_super_admin());

alter policy "psych_drug_links_admin_all_sel" on public."psych_drug_links"
  using (is_admin());

alter policy "psych_drug_links_admin_all_upd" on public."psych_drug_links"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_drug_links_select_published_or_admin" on public."psych_drug_links"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_drugs_admin_all_del" on public."psych_drugs"
  using (is_super_admin());

alter policy "psych_drugs_admin_all_ins" on public."psych_drugs"
  with check (is_super_admin());

alter policy "psych_drugs_admin_all_sel" on public."psych_drugs"
  using (is_admin());

alter policy "psych_drugs_admin_all_upd" on public."psych_drugs"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_drugs_select_published_or_admin" on public."psych_drugs"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_mechanism_tags_admin_all_del" on public."psych_mechanism_tags"
  using (is_super_admin());

alter policy "psych_mechanism_tags_admin_all_ins" on public."psych_mechanism_tags"
  with check (is_super_admin());

alter policy "psych_mechanism_tags_admin_all_sel" on public."psych_mechanism_tags"
  using (is_admin());

alter policy "psych_mechanism_tags_admin_all_upd" on public."psych_mechanism_tags"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_timeline_admin_all_del" on public."psych_med_timeline"
  using (is_super_admin());

alter policy "psych_timeline_admin_all_ins" on public."psych_med_timeline"
  with check (is_super_admin());

alter policy "psych_timeline_admin_all_sel" on public."psych_med_timeline"
  using (is_admin());

alter policy "psych_timeline_admin_all_upd" on public."psych_med_timeline"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_timeline_select_pub_or_admin" on public."psych_med_timeline"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_checklist_admin_all_del" on public."psych_observation_checklist"
  using (is_super_admin());

alter policy "psych_checklist_admin_all_ins" on public."psych_observation_checklist"
  with check (is_super_admin());

alter policy "psych_checklist_admin_all_sel" on public."psych_observation_checklist"
  using (is_admin());

alter policy "psych_checklist_admin_all_upd" on public."psych_observation_checklist"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_checklist_select_pub_or_admin" on public."psych_observation_checklist"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_observation_prompts_admin_all_del" on public."psych_observation_prompts"
  using (is_super_admin());

alter policy "psych_observation_prompts_admin_all_ins" on public."psych_observation_prompts"
  with check (is_super_admin());

alter policy "psych_observation_prompts_admin_all_sel" on public."psych_observation_prompts"
  using (is_admin());

alter policy "psych_observation_prompts_admin_all_upd" on public."psych_observation_prompts"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_observation_prompts_select_pub_or_admin" on public."psych_observation_prompts"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_rf_admin_all_del" on public."psych_red_flags"
  using (is_super_admin());

alter policy "psych_rf_admin_all_ins" on public."psych_red_flags"
  with check (is_super_admin());

alter policy "psych_rf_admin_all_sel" on public."psych_red_flags"
  using (is_admin());

alter policy "psych_rf_admin_all_upd" on public."psych_red_flags"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_rf_select_pub_or_admin" on public."psych_red_flags"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_review_audit_admin_insert" on public."psych_review_audit"
  with check (is_super_admin());

alter policy "psych_review_audit_admin_select" on public."psych_review_audit"
  using (is_admin());

alter policy "psych_session_obs_admin_all_del" on public."psych_session_observations"
  using (is_super_admin());

alter policy "psych_session_obs_admin_all_ins" on public."psych_session_observations"
  with check (is_super_admin());

alter policy "psych_session_obs_admin_all_sel" on public."psych_session_observations"
  using (is_admin());

alter policy "psych_session_obs_admin_all_upd" on public."psych_session_observations"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_session_obs_select_pub_or_admin" on public."psych_session_observations"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_sources_admin_all_del" on public."psych_sources"
  using (is_super_admin());

alter policy "psych_sources_admin_all_ins" on public."psych_sources"
  with check (is_super_admin());

alter policy "psych_sources_admin_all_sel" on public."psych_sources"
  using (is_admin());

alter policy "psych_sources_admin_all_upd" on public."psych_sources"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_tq_admin_all_del" on public."psych_therapist_questions"
  using (is_super_admin());

alter policy "psych_tq_admin_all_ins" on public."psych_therapist_questions"
  with check (is_super_admin());

alter policy "psych_tq_admin_all_sel" on public."psych_therapist_questions"
  using (is_admin());

alter policy "psych_tq_admin_all_upd" on public."psych_therapist_questions"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_tq_select_pub_or_admin" on public."psych_therapist_questions"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_tp_admin_all_del" on public."psych_therapy_planning"
  using (is_super_admin());

alter policy "psych_tp_admin_all_ins" on public."psych_therapy_planning"
  with check (is_super_admin());

alter policy "psych_tp_admin_all_sel" on public."psych_therapy_planning"
  using (is_admin());

alter policy "psych_tp_admin_all_upd" on public."psych_therapy_planning"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "psych_tp_select_pub_or_admin" on public."psych_therapy_planning"
  using (((status = 'published'::text) OR is_admin()));

alter policy "psych_ack_insert_own" on public."psych_user_acknowledgements"
  with check ((auth.uid() = user_id));

alter policy "psych_ack_select_own" on public."psych_user_acknowledgements"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "quest_progress_select_own_or_admin" on public."quest_progress"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "quests_admin_manage_del" on public."quests"
  using (is_super_admin());

alter policy "quests_admin_manage_ins" on public."quests"
  with check (is_super_admin());

alter policy "quests_admin_manage_sel" on public."quests"
  using (is_admin());

alter policy "quests_admin_manage_upd" on public."quests"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "quiz_attempts_insert_own" on public."quiz_attempts"
  with check ((auth.uid() = user_id));

alter policy "quiz_attempts_select_own_or_admin" on public."quiz_attempts"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "quiz_attempts_server_only_ins" on public."quiz_attempts"
  with check (is_super_admin());

alter policy "quiz_attempts_server_only_upd" on public."quiz_attempts"
  using (is_super_admin());

alter policy "review_cards_own_select" on public."review_cards"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "rights_registry_admin_all_del" on public."rights_registry"
  using (is_super_admin());

alter policy "rights_registry_admin_all_ins" on public."rights_registry"
  with check (is_super_admin());

alter policy "rights_registry_admin_all_sel" on public."rights_registry"
  using (is_admin());

alter policy "rights_registry_admin_all_upd" on public."rights_registry"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "rubric_dimensions_admin_all_del" on public."rubric_dimensions"
  using (is_super_admin());

alter policy "rubric_dimensions_admin_all_ins" on public."rubric_dimensions"
  with check (is_super_admin());

alter policy "rubric_dimensions_admin_all_sel" on public."rubric_dimensions"
  using (is_admin());

alter policy "rubric_dimensions_admin_all_upd" on public."rubric_dimensions"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "scoring_corrections_admin_all_del" on public."scoring_corrections"
  using (is_super_admin());

alter policy "scoring_corrections_admin_all_ins" on public."scoring_corrections"
  with check (is_super_admin());

alter policy "scoring_corrections_admin_all_sel" on public."scoring_corrections"
  using (is_admin());

alter policy "scoring_corrections_admin_all_upd" on public."scoring_corrections"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "sct_attempts_select_own_or_admin" on public."sct_attempts"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "sct_expert_admin_all_del" on public."sct_expert_responses"
  using (is_super_admin());

alter policy "sct_expert_admin_all_ins" on public."sct_expert_responses"
  with check (is_super_admin());

alter policy "sct_expert_admin_all_sel" on public."sct_expert_responses"
  using (is_admin());

alter policy "sct_expert_admin_all_upd" on public."sct_expert_responses"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "sct_items_admin_manage_del" on public."sct_items"
  using (is_super_admin());

alter policy "sct_items_admin_manage_ins" on public."sct_items"
  with check (is_super_admin());

alter policy "sct_items_admin_manage_sel" on public."sct_items"
  using (is_admin());

alter policy "sct_items_admin_manage_upd" on public."sct_items"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "sct_items_select_published" on public."sct_items"
  using ((((status = 'published'::text) AND (approved = true)) OR is_admin()));

alter policy "sct_panel_admin_manage_del" on public."sct_panel_members"
  using (is_super_admin());

alter policy "sct_panel_admin_manage_ins" on public."sct_panel_members"
  with check (is_super_admin());

alter policy "sct_panel_admin_manage_sel" on public."sct_panel_members"
  using (is_admin());

alter policy "sct_panel_admin_manage_upd" on public."sct_panel_members"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "sct_panel_select_own_or_admin" on public."sct_panel_members"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "sim_branches_insert_owner" on public."sim_branches"
  with check ((EXISTS ( SELECT 1
   FROM sim_sessions s
  WHERE ((s.id = sim_branches.parent_session_id) AND (s.user_id = auth.uid())))));

alter policy "sim_branches_select_owner_or_admin" on public."sim_branches"
  using (((EXISTS ( SELECT 1
   FROM sim_sessions s
  WHERE (((s.id = sim_branches.parent_session_id) OR (s.id = sim_branches.new_session_id)) AND (s.user_id = auth.uid())))) OR is_admin()));

alter policy "sim_cases_admin_manage_del" on public."sim_cases"
  using (is_super_admin());

alter policy "sim_cases_admin_manage_ins" on public."sim_cases"
  with check (is_super_admin());

alter policy "sim_cases_admin_manage_sel" on public."sim_cases"
  using (is_admin());

alter policy "sim_cases_admin_manage_upd" on public."sim_cases"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "sim_cases_select_published" on public."sim_cases"
  using ((((status = 'published'::text) AND (approved = true)) OR is_admin()));

alter policy "sim_interview_grades_own" on public."sim_interview_grades"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "sim_scores_select_own_or_admin" on public."sim_scores"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "sim_sessions_insert_own" on public."sim_sessions"
  with check ((auth.uid() = user_id));

alter policy "sim_sessions_select_own_or_admin" on public."sim_sessions"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "sim_sessions_update_own_or_admin" on public."sim_sessions"
  using (((auth.uid() = user_id) OR is_super_admin()));

alter policy "sim_turns_insert_own" on public."sim_turns"
  with check ((auth.uid() = user_id));

alter policy "sim_turns_select_own_or_admin" on public."sim_turns"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "skill_state_own_select" on public."skill_state"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "sort_results_own" on public."sort_results"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "standing_snapshots_select_own" on public."standing_snapshots"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "streak_repairs_select_own" on public."streak_repairs"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "streaks_insert_own" on public."streaks"
  with check ((auth.uid() = user_id));

alter policy "streaks_select_own_or_admin" on public."streaks"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "streaks_server_only_ins" on public."streaks"
  with check (is_super_admin());

alter policy "streaks_server_only_upd" on public."streaks"
  using (is_super_admin());

alter policy "streaks_update_own" on public."streaks"
  using ((auth.uid() = user_id));

alter policy "student_details_own_insert" on public."student_details"
  with check ((auth.uid() = user_id));

alter policy "student_details_own_select" on public."student_details"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "student_details_own_update" on public."student_details"
  using (((auth.uid() = user_id) OR is_super_admin()))
  with check (((auth.uid() = user_id) OR is_super_admin()));

alter policy "study_marks_own_delete" on public."study_marks"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "study_marks_own_insert" on public."study_marks"
  with check ((( SELECT auth.uid() AS uid) = user_id));

alter policy "study_marks_own_select" on public."study_marks"
  using ((( SELECT auth.uid() AS uid) = user_id));

alter policy "study_marks_own_update" on public."study_marks"
  using ((( SELECT auth.uid() AS uid) = user_id))
  with check ((( SELECT auth.uid() AS uid) = user_id));

alter policy "style_patterns_admin_all_del" on public."style_patterns"
  using (is_super_admin());

alter policy "style_patterns_admin_all_ins" on public."style_patterns"
  with check (is_super_admin());

alter policy "style_patterns_admin_all_sel" on public."style_patterns"
  using (is_admin());

alter policy "style_patterns_admin_all_upd" on public."style_patterns"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "submission_files_admin_manage_del" on public."submission_files"
  using (is_super_admin());

alter policy "submission_files_admin_manage_ins" on public."submission_files"
  with check (is_super_admin());

alter policy "submission_files_admin_manage_sel" on public."submission_files"
  using (is_admin());

alter policy "submission_files_admin_manage_upd" on public."submission_files"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "submission_files_delete_owner_pending" on public."submission_files"
  using ((EXISTS ( SELECT 1
   FROM submissions s
  WHERE ((s.id = submission_files.submission_id) AND (s.user_id = auth.uid()) AND (s.status = 'pending_review'::text)))));

alter policy "submission_files_insert_owner_pending" on public."submission_files"
  with check ((EXISTS ( SELECT 1
   FROM submissions s
  WHERE ((s.id = submission_files.submission_id) AND (s.user_id = auth.uid()) AND (s.status = 'pending_review'::text)))));

alter policy "submission_files_select_owner_or_admin" on public."submission_files"
  using ((is_admin() OR (EXISTS ( SELECT 1
   FROM submissions s
  WHERE ((s.id = submission_files.submission_id) AND (s.user_id = auth.uid()))))));

alter policy "submissions_insert_published_lesson" on public."submissions"
  with check (((auth.uid() = user_id) AND (EXISTS ( SELECT 1
   FROM ((assignments a
     JOIN lessons l ON ((l.id = a.lesson_id)))
     JOIN courses c ON ((c.id = l.course_id)))
  WHERE ((a.id = submissions.assignment_id) AND (c.is_published = true))))));

alter policy "submissions_select_own_or_admin" on public."submissions"
  using (((( SELECT auth.uid() AS uid) = user_id) OR is_admin()));

alter policy "submissions_update_admin_only" on public."submissions"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "submissions_update_own_while_pending" on public."submissions"
  using (((auth.uid() = user_id) AND (status = 'pending_review'::text)))
  with check (((auth.uid() = user_id) AND (status = 'pending_review'::text)));

alter policy "supervision_insert_own" on public."supervision_entries"
  with check ((auth.uid() = user_id));

alter policy "supervision_select_own_or_admin" on public."supervision_entries"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "supervision_update_admin" on public."supervision_entries"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "supervision_update_own" on public."supervision_entries"
  using ((auth.uid() = user_id))
  with check ((auth.uid() = user_id));

alter policy "test_mode_admin_select" on public."test_mode"
  using (is_admin());

alter policy "test_mode_own_select" on public."test_mode"
  using (((( SELECT auth.uid() AS uid) = admin_id) OR (( SELECT auth.uid() AS uid) = test_user_id)));

alter policy "tip_dismissals_own_delete" on public."tip_dismissals"
  using ((auth.uid() = user_id));

alter policy "tip_dismissals_own_insert" on public."tip_dismissals"
  with check ((auth.uid() = user_id));

alter policy "tip_dismissals_own_select" on public."tip_dismissals"
  using ((auth.uid() = user_id));

alter policy "transcript_chunks_admin_manage_del" on public."transcript_chunks"
  using (is_super_admin());

alter policy "transcript_chunks_admin_manage_ins" on public."transcript_chunks"
  with check (is_super_admin());

alter policy "transcript_chunks_admin_manage_sel" on public."transcript_chunks"
  using (is_admin());

alter policy "transcript_chunks_admin_manage_upd" on public."transcript_chunks"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "transcript_chunks_select_admin_or_published" on public."transcript_chunks"
  using (is_admin());

alter policy "voice_metrics_insert_own" on public."voice_metrics"
  with check ((auth.uid() = user_id));

alter policy "voice_metrics_select_own_or_admin" on public."voice_metrics"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "voice_sessions_insert_own" on public."voice_sessions"
  with check ((auth.uid() = user_id));

alter policy "voice_sessions_select_own_or_admin" on public."voice_sessions"
  using (((auth.uid() = user_id) OR is_admin()));

alter policy "wall_posts_admin_manage_del" on public."wall_posts"
  using (is_super_admin());

alter policy "wall_posts_admin_manage_ins" on public."wall_posts"
  with check (is_super_admin());

alter policy "wall_posts_admin_manage_sel" on public."wall_posts"
  using (is_admin());

alter policy "wall_posts_admin_manage_upd" on public."wall_posts"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "wall_posts_insert_own" on public."wall_posts"
  with check (((auth.uid() = author_id) AND (is_super_admin() OR ((is_faculty = false) AND (is_pinned = false)))));

alter policy "wall_posts_select_visible" on public."wall_posts"
  using ((is_admin() OR (is_anonymous = false)));

alter policy "wall_reactions_delete_own" on public."wall_reactions"
  using ((auth.uid() = author_id));

alter policy "wall_reactions_insert_own" on public."wall_reactions"
  with check ((auth.uid() = author_id));

alter policy "wall_replies_admin_manage_del" on public."wall_replies"
  using (is_super_admin());

alter policy "wall_replies_admin_manage_ins" on public."wall_replies"
  with check (is_super_admin());

alter policy "wall_replies_admin_manage_sel" on public."wall_replies"
  using (is_admin());

alter policy "wall_replies_admin_manage_upd" on public."wall_replies"
  using (is_super_admin())
  with check (is_super_admin());

alter policy "wall_replies_insert_own" on public."wall_replies"
  with check (((auth.uid() = author_id) AND (is_super_admin() OR (is_faculty = false))));

alter policy "wall_replies_select_visible" on public."wall_replies"
  using ((is_admin() OR (is_anonymous = false)));

alter policy "wall_reports_insert_own" on public."wall_reports"
  with check ((auth.uid() = reported_by));

alter policy "wall_reports_select_own_or_admin" on public."wall_reports"
  using (((auth.uid() = reported_by) OR is_admin()));

alter policy "xp_ledger_select_own" on public."xp_ledger"
  using (((auth.uid() = user_id) OR is_admin()));


commit;

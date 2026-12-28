The test student account is marked `is_test` and shows a Test badge in the admin student list.
Its sign-in details are not kept in this repository: scripts read `TEST_ACCOUNT_EMAIL` and `TEST_ACCOUNT_PASSWORD`, end-to-end tests read `E2E_EMAIL` and `E2E_PASSWORD`.
A Super Admin can give it a new password in the student list (Reset test password); it is shown once.

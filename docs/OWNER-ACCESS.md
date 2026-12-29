# Owner access and public contact configuration

Mawmaw has one owner account. A valid Supabase session alone does not grant admin access. The application must also receive the specific account's UUID in the server-only `MAWMAW_ADMIN_USER_ID` environment variable. An unset or invalid value denies all admin access; public pages and enquiry submission are not gated on it.

Before a production release, the owner must verify their account in the project's Supabase Auth Users dashboard, and the authorized operator must set its UUID in the production server environment. Do not put it in a `NEXT_PUBLIC_` variable, a committed file, or a browser client. Verify that self-registration and unused anonymous/provider sign-in options are disabled in Auth settings. Do not change the owner's credentials or create additional users without approval.

Draft preview also requires the configured owner on activation and on every draft read, even with a previously issued preview cookie. The legacy preview token alone does not grant access. Logout clears active preview mode.

The owner should confirm that the `Nomor Telepon (WhatsApp)` value in `/admin/settings` is the intended public studio contact, or leave it blank to disable optional WhatsApp follow-up. The app validates and normalizes the configured number, saves enquiries first, and offers the customer an explicit link only after persistence succeeds. It never sends a WhatsApp message automatically. Settings changes immediately expire cached site settings. If email notifications are enabled separately, confirm the intended `ADMIN_NOTIFICATION_EMAIL` recipient before servicing real enquiries.

Release check: with the authorized owner, verify admin login, inbox and content/settings controls; verify unauthorized identities cannot use admin access; check the public contact configuration without submitting real enquiries in test environments. Do not enable preview deployments solely for these checks.

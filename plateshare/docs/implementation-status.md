# PlateShare Implementation Status

This document records professional-readiness work achieved after the initial
application review and identifies the remaining work. Each incomplete item
includes a resolution path so it can be converted into a scoped implementation
task.

## Achieved

### Claim lifecycle

Added:

- Claimed-member and listing-owner cancellation
- Listing-owner completion with "Mark collected"
- Claim actions on listing details and owner-listing views
- A `/account/claims` claim-history page
- A server-authorized `/api/claims/[claimId]` mutation endpoint
- Transactional claim updates
- Automatic listing restoration to `AVAILABLE` after cancellation

This provides an end-to-end active claim lifecycle instead of leaving claims
indefinitely in the active state.

### Reporting

Added:

- Listing and recipe report forms
- Duplicate-open-report prevention
- Report reason and details fields
- `/api/reports` submission endpoint
- Prisma `Report`, `ReportStatus`, and `ReportTarget` models
- A database migration

This provides a community trust-and-safety submission path.

### Discovery pagination

Added:

- Twelve-result listing and recipe pages
- Result totals and page navigation
- Maximum page-size protection

This prevents unbounded initial browse queries.

### Legal and community pages

Added:

- `/community-guidelines`
- `/privacy`
- `/terms`
- Footer links

These pages establish baseline safety, privacy, and acceptable-use information.

### Responsive navigation

Added:

- Responsive wrapping for account controls
- Secondary account actions hidden at smaller breakpoints
- Persistent account and sign-out controls
- Site-footer navigation

### Documentation

Added or updated:

- [Professional readiness review](./professional-readiness-review.md)
- This implementation-status document

## Validation achieved

The following commands pass:

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

## Still missing

### Database migration deployment

**Status:** Not automatically applied.

**Reason:** The reporting migration exists under `prisma/migrations`, but it
must be run in each target database.

**Resolution:**

1. Set `DATABASE_URL` for the deployment database.
2. Run `npm run db:deploy` during every release.
3. Verify the report tables and enum types exist.
4. Fail the deployment if migration verification fails.

**Completion condition:** A valid report creates a database row in the target
environment and the report API returns `201`.

### Moderation dashboard and administrator actions

**Status:** Missing.

**Reason:** Reports can be stored, but no moderator role, protected report
queue, resolution action, suspension workflow, or moderation audit exists.

**Resolution:**

1. Add a least-privilege administrator or moderator role.
2. Add an authorized moderator-only report queue.
3. Add report status transitions and resolution notes.
4. Implement content removal and temporary or permanent account suspension.
5. Add immutable moderation audit records.
6. Add tests for role checks and every moderation mutation.

**Completion condition:** A moderator can review, resolve, dismiss, or action
a report and record the outcome.

### Image uploads

**Status:** Missing.

**Reason:** The schema contains `imageUrl`, but no upload UI, storage provider,
file validation, image transformation, or deletion workflow exists.

**Resolution:**

1. Select an object-storage or managed-image provider.
2. Add server-side signed or credentialed uploads.
3. Validate MIME type, dimensions, and file size.
4. Generate responsive variants or use a CDN.
5. Add image inputs to listing and recipe forms.
6. Delete or orphan old images after updates and content removal.

**Completion condition:** Members can upload, preview, replace, and remove
listing or recipe images without storing untrusted files locally.

### Password reset and account recovery

**Status:** Missing.

**Reason:** Better Auth provides email/password sign-in, but password recovery,
password change, verification enforcement, session management, and account
deletion workflows are not configured.

**Resolution:**

1. Configure a transactional email provider and sender domain.
2. Enable Better Auth verification and password-reset features.
3. Add forgot-password and password-change pages.
4. Add account-level active-session management.
5. Add account deletion and personal-data export.
6. Add reset and verification abuse tests.

**Completion condition:** Members can verify email, recover a password, change
password, review active sessions, and delete or export their account.

### Email and in-app notifications

**Status:** Missing.

**Reason:** Claim and listing events are visible in the UI, but no notification
model, delivery provider, notification menu, or background delivery queue exists.

**Resolution:**

1. Define notification events and in-app templates.
2. Add a notification model and read-state API.
3. Add a notification menu and details page.
4. Integrate an email provider and delivery queue.
5. Add retries, failure recording, and notification preferences.
6. Cover claim, cancellation, completion, expiry, and moderation events.

**Completion condition:** Supported events create an in-app notification and,
when enabled, produce a recorded email delivery result.

### Private participant messaging

**Status:** Missing.

**Reason:** It requires message models, participant authorization, moderation,
retention rules, and perhaps real-time delivery.

**Resolution:**

1. Add conversation and message models.
2. Restrict conversations to the listing owner and active claimant.
3. Add read/unread state and retention rules.
4. Add text reporting and moderator removal.
5. Add in-app and email notification integration.
6. Add authorization tests for every conversation and message endpoint.

**Completion condition:** Only authorized owner/claimant participants can
exchange listing messages and abusive conversations can be removed.

### Public member profiles and reputation

**Status:** Missing.

**Reason:** No public profile route, rating model, reliability policy, or
approved activity view exists.

**Resolution:**

1. Define public profile fields and privacy rules.
2. Add an opted-in public-profile route.
3. Define rating inputs and prevent self-rating.
4. Add aggregate claim and listing outcomes.
5. Add profile blocking, reporting, and moderation controls.
6. Document what ratings do and do not affect.

**Completion condition:** Members can publish an opted-in profile showing
approved activity without exposing private pickup information.

### Recipe and planner enhancements

**Status:** Partially missing.

**Reason:** The app has recipe and planner basics, but structured ingredients,
grocery lists, plan templates, scaling, drag-and-drop, print, and calendar
export are not implemented.

**Resolution:**

1. Decide whether ingredients are normalized fields or structured records.
2. Add serving scaling and grocery aggregation.
3. Add copy-week and plan-template operations.
4. Add print and calendar-export views.
5. Evaluate drag-and-drop support for mobile and keyboard access.

**Completion condition:** Members can scale recipes, generate grocery lists,
copy plans, export or print plans, and perform all key interactions by keyboard.

### Location and map discovery

**Status:** Missing.

**Reason:** Pickup addresses are private text fields, and no coordinates,
geocoding provider, distance search, or map privacy policy exists.

**Resolution:**

1. Select a geocoding provider and configure credentials.
2. Store coordinates separately from private addresses.
3. Add postcode or location search parameters.
4. Implement radius filtering and map queries.
5. Add explicit location-privacy disclosure.
6. Ensure private addresses remain restricted.

**Completion condition:** Public listings can be searched within a selected
radius while private pickup details remain visible only to authorized users.

### Dietary and recipe discovery filters

**Status:** Missing.

**Reason:** The recipe model lacks cuisine, dietary, tag, difficulty, and cost
attributes.

**Resolution:**

1. Define enum or normalized recipe attributes.
2. Add schema fields and migrations.
3. Update recipe create and edit forms.
4. Add validated query parameters and browse controls.
5. Add database indexes for frequently filtered fields.

**Completion condition:** Members can filter and paginate recipes by supported
attributes with accurate empty states.

### Automated claim expiration

**Status:** Missing.

**Reason:** Claims can be cancelled manually, but no scheduled worker or cron
provider exists and expiration policy is undefined.

**Resolution:**

1. Define expiry rules for abandoned and expired claims.
2. Add a scheduled deployment worker or cron command.
3. Transition expired claims transactionally.
4. Restore eligible listings and record a machine-readable reason.
5. Add logging, retry handling, and operational monitoring.

**Completion condition:** Expired claims transition automatically and affected
listings are restored or removed according to the documented policy.

### Complete test suite

**Status:** Missing.

**Reason:** The repository has no test or spec suite, and database/auth
fixtures are not yet configured.

**Resolution:**

1. Add Vitest or an equivalent unit-test runner.
2. Add a test database and migration fixture.
3. Test validation, ownership, claim races, reports, and API authorization.
4. Add Playwright browser journeys for critical flows.
5. Add lint, type-check, test, and build gates to CI.

**Completion condition:** Critical server mutations and browser journeys run
in CI and block merges when behavior is incorrect.

### Production monitoring

**Status:** Missing.

**Reason:** No centralized error tracker, uptime monitor, health endpoint,
correlation logging, analytics, or backup verification is configured.

**Resolution:**

1. Add structured logging and request correlation IDs.
2. Configure centralized error reporting.
3. Add uptime monitoring and a readiness endpoint.
4. Add privacy-safe product analytics.
5. Configure backup verification and restore testing.
6. Add alert ownership and incident runbooks.

**Completion condition:** Errors and uptime are observable, deployment health
is measurable, restores are tested, and incidents have owners.

### Advanced accessibility audit

**Status:** Partially missing.

**Reason:** Basic focus styles and live regions exist, but no complete keyboard,
screen-reader, contrast, zoom, or mobile audit has been performed.

**Resolution:**

1. Run automated checks across primary routes.
2. Test keyboard-only navigation and focus.
3. Test with representative screen readers and zoom.
4. Verify labels, contrast, dialogs, errors, and live regions.
5. Add relevant regression checks to CI.

**Completion condition:** Critical flows have no known blocking accessibility
findings and remain usable with keyboard, zoom, and screen readers.

### Full production deployment configuration

**Status:** Missing.

**Reason:** Production database credentials, secrets, storage, email, monitoring,
analytics, and migration automation depend on the hosting environment.

**Resolution:**

1. Configure production database and Better Auth secrets.
2. Add migration and pre-deployment validation scripts.
3. Configure storage, email, monitoring, and analytics providers.
4. Add backup and rollback procedures.
5. Add deployment health verification and release documentation.

**Completion condition:** A documented deployment can migrate, build, start,
pass health checks, and roll back without exposing secrets or bypassing
configuration.

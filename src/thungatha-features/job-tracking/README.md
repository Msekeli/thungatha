# Job Tracking

Feature boundary for actual job application records, application status, history, follow-ups, next actions, and submitted-material references.

## Route

- Canonical route: `/job-tracking`.
- The legacy `/applications` route redirects to `/job-tracking`.
- Workspace navigation uses the canonical route.

## Current UI implementation

- `ui/job-tracking-dashboard.tsx` — dashboard, summary cards, pipeline overview, upcoming-actions panel, search/status filtering, list and detail view with editable status, notes, next action and due date, and a chronological status-history timeline.
- `ui/application-list.tsx` — responsive application list.
- `ui/application-stat-card.tsx` — reusable application summary card.
- `ui/application-status-badge.tsx` — reusable lifecycle status badge.
- `ui/application-filters.tsx` — search and lifecycle status filter controls.
- `ui/application-empty-state.tsx` — no-application state.
- `ui/record-application-dialog.tsx` — interactive record-application form.
- `types/application.ts` — frontend-only application types and lifecycle status values.

## Persistence and lifecycle

Application records are loaded and saved through authenticated API routes. The database migrations add user-owned application records, status history and three RPCs: atomic application creation with its initial history event, validated status changes with history, and updates to notes/next-action details. The RPCs derive the owner from the authenticated JWT; users have user-scoped read policies and no direct table-write grants.

Notes, next actions and due dates are persisted through the details RPC. Status corrections require a reason and are recorded as correction events. Ordinary transitions follow the forward-only matrix in `milestones/M5-JOB-TRACKING.md`. Repeated interviews belong in interview activity, not duplicate status transitions.

The upcoming-actions panel sorts user-entered actions by due date and marks past dates as overdue. These are planning items only: no reminder, email or notification is sent.

Rejected and Withdrawn status updates clear the application-specific description snapshot in the active application row while preserving the compact application record and status history. This SQL update does not prove immediate physical erasure from database pages, replicas or backups; that retention behaviour remains unverified.

The CV reference stores the submitted CV version ID and version number together and is protected by a composite foreign key. A referenced CV version cannot be deleted while the application depends on it.

## Database migrations

The Job Tracking migrations are:

- `20261130000100_job_tracking_records.sql`
- `20261130000200_job_tracking_lifecycle_rpcs.sql`
- `20261130000300_job_tracking_details_rpc.sql`

They depend on the existing `profiles`, `jobs`, `profile_versions` and `cv_versions` schema. They have not been applied to the cloud Supabase database. Authenticated-route integration, a linked-project migration dry-run and live RLS/ownership verification remain outstanding.

## Ownership

- `ui/` — application lists, detail views, status updates, interviews and follow-up workflows.
- `types/` — frontend feature types only; these are not a database schema.
- `server/` — application-record validation, ownership checks, persistence, retention and lifecycle operations.

Do not treat a saved or opened job listing as an application, and do not claim an application was submitted unless the user confirms it.

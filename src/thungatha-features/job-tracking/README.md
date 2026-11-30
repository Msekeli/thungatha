# Job Tracking

Feature boundary for actual job application records, application status, history, follow-ups, next actions, and submitted-material references.

## Route

- Canonical route: `/job-tracking`.
- The legacy `/applications` route redirects to `/job-tracking`.
- Workspace navigation uses the canonical route.

## Current UI implementation

- `ui/job-tracking-dashboard.tsx` — dashboard, summary cards, pipeline overview, upcoming-actions panel, search/status filtering, list and detail view with editable current status, next action and due date, and a chronological status-history timeline.
- `ui/application-list.tsx` — responsive application list.
- `ui/application-stat-card.tsx` — reusable application summary card.
- `ui/application-status-badge.tsx` — reusable lifecycle status badge.
- `ui/application-filters.tsx` — search and lifecycle status filter controls.
- `ui/application-empty-state.tsx` — no-application state.
- `ui/record-application-dialog.tsx` — interactive record-application form.
- `types/application.ts` — frontend-only application types and lifecycle status values.

Application records are now loaded from and saved to Supabase through authenticated API routes. Status changes are validated by a database RPC and written atomically with their history event. Next actions and due dates are still held only in client state and are not yet persisted. The upcoming-actions panel lists applications with both a next-action description and due date, sorts them by due date, and marks past dates as overdue. These are user-entered planning items only: no reminder, email or notification is sent. The detail preview allows the current status to be changed and records each distinct change with its previous status, new status and timestamp. The initial recorded status is also shown in the timeline. Changing the status to Rejected or Withdrawn clears the application-specific full job-description snapshot from the active application record. Physical erasure from database pages and backups is not yet verified. The compact application record and status history remain. Database ownership is enforced through user-scoped RPCs and RLS. Notes are captured when the record is created; editing notes, next-action persistence, reminders, and the correction UI are not yet implemented.

The status values are Draft, Submitted, Under review, Interview, Offer, Accepted, Rejected and Withdrawn. Ordinary status changes follow the forward-only matrix documented in `milestones/M5-JOB-TRACKING.md`; terminal outcomes require a reasoned correction rather than a normal status update. Repeated interviews belong in interview activity, not duplicate status transitions. Users must explicitly choose Submitted; opening or saving a job does not imply an application was sent. The transition utility supports the client preview; the database RPC independently enforces the same ordinary transition matrix and persists history.

## Planned ownership

- `ui/` — application lists, detail views, status updates, interviews and follow-up workflows.
- `types/` — frontend feature types only; these are not a database schema.
- `server/` — application-record validation, ownership checks, persistence, retention and lifecycle operations.

Do not treat a saved or opened job listing as an application, and do not claim an application was submitted unless the user confirms it.

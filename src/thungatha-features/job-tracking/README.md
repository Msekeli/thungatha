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

The current screen is a client-side UI prototype. Records, next actions and due dates are held in React page state only and disappear when the page session is reset. The upcoming-actions panel lists applications with both a next-action description and due date, sorts them by due date, and marks past dates as overdue. These are user-entered planning items only: no reminder, email or notification is sent. The detail preview allows the current status to be changed and records each distinct change with its previous status, new status and timestamp. The initial recorded status is also shown in the timeline. Changing the status to Rejected or Withdrawn clears the application-specific full job-description snapshot in that preview. This only demonstrates the product rule and is not a secure or durable deletion operation. No application API, database persistence, server validation, ownership enforcement, durable status history, or reminders are implemented. Preview history is held in page state and is not persisted.

The status values are Draft, Submitted, Under review, Interview, Offer, Accepted, Rejected and Withdrawn. Ordinary status changes follow the forward-only matrix documented in `milestones/M5-JOB-TRACKING.md`; terminal outcomes require a reasoned correction rather than a normal status update. Repeated interviews belong in interview activity, not duplicate status transitions. Users must explicitly choose Submitted; opening or saving a job does not imply an application was sent. The current transition utility and preview are client-side only; server enforcement and durable history are not implemented.

## Planned ownership

- `ui/` — application lists, detail views, status updates, interviews and follow-up workflows.
- `types/` — frontend feature types only; these are not a database schema.
- `server/` — application-record validation, ownership checks, persistence, retention and lifecycle operations.

Do not treat a saved or opened job listing as an application, and do not claim an application was submitted unless the user confirms it.

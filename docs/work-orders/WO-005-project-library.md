# WO-005: Implement the local project library

- Status: Blocked pending WO-002 and WO-004
- Phase: 2
- Dependencies: WO-002, WO-004

## Objective

Provide an accessible offline home screen where users safely create, find, open, rename, duplicate, and delete local book projects.

## Required reading

- `AGENTS.md`
- `docs/00-product-requirements.md`
- `docs/01-user-experience.md`
- `docs/04-pagination-and-print.md`
- `docs/09-open-decisions.md` (OD-006)

## Scope

- Empty, loading, populated, search, and error states.
- Project cards/rows with title, optional author, modified time, and safe lightweight metadata.
- Guided create-book wizard using only validated page/theme presets.
- Open project and restore last workspace destination.
- Rename with validation and duplicate as a transactional background operation.
- Delete confirmation naming the book and explaining recovery policy.
- Visible local/offline ownership messaging.
- Hooks/placeholders for backup/restore actions, implemented in WO-016.

## Tests

- Create with recommended defaults and validation errors.
- Search Urdu titles and mixed numerals without mutating data.
- Rename, duplicate success/failure, and duplicate cancellation policy.
- Delete confirmation/cancel and recoverable deletion behavior.
- Empty/loading/storage-failure states.
- Accessibility, TalkBack labels, touch targets, RTL order, and large text.
- E2E: launch offline, create, reopen after restart, rename, duplicate, and safely delete test project.

## Acceptance criteria

- No account/network requirement exists.
- Creating a project results in a valid persisted domain project.
- Duplicate never shares mutable asset/content identity accidentally.
- Destructive actions are not adjacent/prominent enough to trigger accidentally without confirmation.
- Opening a large library does not load every book's content.
- All strings are localized.

## Out of scope

Cloud projects, templates marketplace, editor implementation, full backup/restore, purchase gating, and arbitrary custom page settings before press validation.

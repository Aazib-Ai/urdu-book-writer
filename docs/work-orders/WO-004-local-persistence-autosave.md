# WO-004: Implement local persistence and autosave

- Status: Blocked pending WO-003 and database ADR
- Phase: 2
- Dependencies: WO-003, OD-009 resolution

## Objective

Persist large book projects and assets locally with transactional updates, migrations, non-blocking autosave, and recoverable failure behavior.

## Required reading

- `AGENTS.md`
- `docs/02-document-model.md`
- `docs/05-pdf-and-file-formats.md`
- `docs/06-technical-architecture.md`
- `docs/07-testing-strategy.md`
- accepted database ADR

## Scope

- Define repository interfaces in application/domain-facing code.
- Implement database schema for manifests, outline metadata, content units, styles, assets, and revisions according to the ADR.
- Implement project-scoped asset directories and atomic import staging.
- Add versioned migrations starting at schema version 1.
- Implement transactional save APIs with optimistic revision checks where needed.
- Implement debounced autosave that never runs per keystroke synchronously.
- Expose save states: clean, pending, saving, saved, recoverable error, blocked error.
- Add recovery journal/snapshot behavior approved by OD-016.
- Add startup cleanup for abandoned temporary files without deleting unknown user data.

## Failure behavior

- Full storage: retain in-memory edits where possible, stop claiming “saved,” and show a recoverable error.
- Process death: reopen at last committed transaction and offer recovery data when available.
- Missing asset: keep reference and report it; do not delete the containing content.
- Migration failure: preserve original storage and block mutation until recovery/export path is offered.

## Tests

- Repository CRUD and ordered queries.
- Transaction commit and rollback.
- Concurrent/stale revision handling.
- Autosave debounce/coalescing and flush on safe lifecycle transitions.
- Process interruption simulation at defined write stages.
- Full-storage and permission error mapping.
- Migration from every fixture schema version.
- Corrupt row/asset behavior.
- Performance loading a large outline and one content unit without loading the whole book.

## Acceptance criteria

- Canonical data is never half-written after tested failures.
- Typing-facing APIs do not wait on synchronous disk writes.
- Save UI can truthfully distinguish pending, saved, and failed states.
- Migration tests preserve Unicode, styles, hierarchy, unknown fields as specified, and assets.
- Logs do not contain manuscript text.

## Out of scope

Cloud sync, collaboration, project screens, full backup archive, and cross-session undo unless separately approved.

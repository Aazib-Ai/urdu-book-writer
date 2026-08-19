# WO-016: Implement project backup, restore, and plain-text import

- Status: Blocked pending WO-004 and WO-009
- Phase: 8
- Dependencies: WO-004, WO-009

## Objective

Let users protect and transfer complete editable projects and safely import plain Unicode text, entirely offline.

## Required reading

- `AGENTS.md`
- `docs/02-document-model.md`
- `docs/05-pdf-and-file-formats.md`
- `docs/07-testing-strategy.md`
- accepted project-package ADR

## Scope

### Backup

- Versioned project package manifest and checksums.
- Stream canonical content, styles, settings, images, and legally permitted fonts.
- Progress/cancellation and temporary-to-final publication.
- Clear report for fonts/assets not legally includable.

### Restore

- Validate extension, paths, versions, limits, checksums, schema, and assets before import.
- Reject path traversal, archive bombs, corrupt data, and unsupported future required features.
- Restore as a new project ID by default.
- Never overwrite/delete an existing project on failure.
- Explain missing fonts and preserve archive.

### Plain text

- UTF-8 first, supported encoding handling/preview.
- Import to new project or selected chapter.
- Documented paragraph mapping and selected base style.
- Transactional, cancellable, and undoable where imported into an open project.

## Tests

- Complete backup/restore equivalence for content, Unicode, hierarchy, styles, settings, and assets.
- Restricted/missing custom font behavior.
- Interrupted backup/restore and insufficient storage.
- Corrupt checksum, duplicate ID, traversal, oversized expansion, excessive files, and future version.
- Restore alongside an existing project with same title/IDs.
- Plain-text fixtures for UTF-8, invalid encoding, CRLF/LF, blank lines, combining marks, and large files.
- E2E backup, delete test project, restore, and export comparison.

## Acceptance criteria

- A restored project is losslessly editable within documented font-license exceptions.
- Failed restore leaves the project library unchanged and source archive intact.
- Package parsing is bounded and treats all archive data as untrusted.
- Plain-text import never silently replaces undecodable characters.
- Core backup/restore requires no account or network.

## Out of scope

Cloud sync, collaboration, OCR, arbitrary PDF layout reconstruction, DOCX, and EPUB.

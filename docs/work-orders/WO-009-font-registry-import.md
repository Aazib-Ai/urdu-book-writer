# WO-009: Implement the font registry and custom-font import

- Status: Blocked pending WO-000, WO-004, and OD-004
- Phase: 4
- Dependencies: WO-000, WO-004, approved font/license decision

## Objective

Provide a safe, deterministic registry for licensed bundled fonts and user-imported Urdu/Arabic fonts, including validation, preview, immutable identity, and export readiness.

## Required reading

- `AGENTS.md`
- `docs/03-urdu-arabic-typography.md`
- `docs/05-pdf-and-file-formats.md`
- `docs/06-technical-architecture.md`
- accepted font/shaping ADRs

## Scope

- Register approved bundled fonts with licenses, metadata, checksums, script coverage, and embedding status.
- Define typed font-registry and parser interfaces.
- Import supported font formats through Android document picker into staging.
- Validate format, corruption, metadata, size, duplicate checksum, script fixture coverage, and detectable embedding restrictions.
- Render a standard Urdu/Arabic sample before final registration.
- Atomically install and reference imported fonts by immutable identity.
- List, filter, preview, and remove unused custom fonts safely.
- Detect missing fonts and offer locate/replace/cancel without silently changing final output.

## Tests

- Valid bundled/imported font registration and restart.
- Corrupt, truncated, mislabeled, oversized, duplicate, missing-glyph, and restricted font handling.
- Atomic interruption at every import stage.
- Registry migration and missing-file behavior.
- Fixture shaping/render smoke test per approved bundled font.
- Font removal blocked when referenced or handled through explicit replacement.
- Logs/errors exclude private file contents.

## Acceptance criteria

- Every available font has traceable identity and license/embedding status.
- A bad custom font cannot crash the project, preview, or export path.
- Imported source remains untouched; final registry never points only to transient external access.
- Missing required glyphs are visible before final export.
- App-size impact of bundled fonts is measured and recorded.

## Out of scope

Online font marketplace/downloads, font editing/conversion, unlicensed redistribution, and visual formatting controls.

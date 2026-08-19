# Open decisions and provisional defaults

This file prevents agents from guessing. An unresolved item marked `BLOCKING` must be decided before its dependent work order begins. A provisional default may be used for prototypes only.

## OD-001 — Application UI languages

- Status: Resolved — see ADR-0009
- Question: Urdu only, English only, or switchable Urdu/English?
- Provisional default: switchable Urdu and English; first launch follows Android locale with a visible language selector.

## OD-002 — React Native bootstrap

- Status: Resolved — see ADR-0001
- Question: Expo prebuild/custom dev client or React Native Community CLI?
- Provisional default: Expo tooling with prebuild because it simplifies application tooling while preserving custom native Android modules.

## OD-003 — Minimum Android version and baseline hardware

- Status: Resolved — see ADR-0002
- Needed: Android API level, RAM, CPU class, free storage, screen size, and representative physical devices.
- Provisional benchmark profile: entry-level device with 3 GB RAM and a narrow phone display; no release claim until real devices are selected.

## OD-004 — Supported fonts and licensing

- Status: Resolved — see ADR-0003
- Needed: approved Urdu Nastaliq, Urdu Naskh, Arabic Naskh/Uthmani candidates and redistribution licenses.
- Provisional default: ship a small licensed core set; offer validated custom-font import. “All fonts” is not a safe requirement because licenses and app size vary.

## OD-005 — Quranic content tools

- Status: unresolved.
- Question: Is specialized Quran insertion/search required, or only correct rendering of user-provided Unicode Arabic?
- Provisional MVP: correct rendering only; no bundled Quran database.

## OD-006 — Page-size presets for Pakistan

- Status: Resolved — see ADR-0004
- Needed: interviews with representative printers and sample existing books.
- Candidate presets for validation: A4, A5, 5.5 × 8.5 inches, and 6 × 9 inches. Do not label these “press standard” until validated.

## OD-007 — Press PDF specification

- Status: Resolved — see ADR-0005
- Needed: RGB/grayscale/CMYK expectations, bleed, crop marks, image DPI, font embedding, PDF version, and whether PDF/X is required.
- Provisional MVP: vector Unicode text with embedded fonts, configurable bleed/crop marks, high-resolution images, and standard PDF accepted by validated presses.

## OD-008 — Rich-text editor foundation

- Status: Resolved — see ADR-0006
- Candidates: maintained React Native editor, embedded web editor with strict bridge, custom native-backed editor, or hybrid block editor.
- Decision criteria: RTL caret/selection, IME composition, Nastaliq, serialization, accessibility, chapter performance, undo integration, and measurement consistency.

## OD-009 — Local database

- Status: Resolved — see ADR-0007
- Decision criteria: active maintenance, current React Native architecture support, transactions, migrations, query performance, testability, and license.
- Provisional direction: SQLite-backed repository; library not yet selected.

## OD-010 — PDF/rendering engine

- Status: Resolved — see ADR-0008
- Question: JavaScript scene serializer, maintained React Native/native library, or custom Kotlin PDF module?
- Requirement: one canonical page scene for preview/export and no full-page rasterization of text.

## OD-011 — Editable external export

- Status: unresolved.
- Clarification: searchable vector PDF is not a reliable editable project format.
- Provisional solution: the app-specific project package is the lossless editable format; PDF is the print format. DOCX/HTML export requires a later fidelity specification.

## OD-012 — Existing PDF import

- Status: unresolved and outside core MVP.
- Options: extract selectable text, import pages as backgrounds, preserve page appearance, or OCR scans.
- Provisional MVP: plain-text import first; investigate extraction from Unicode PDFs later. Never promise arbitrary PDF editing.

## OD-013 — Cover support

- Status: unresolved.
- Question: interior title pages only, front cover, or full back/spine/front press cover?
- Provisional MVP: interior book and optional front-cover page. Full cover depends on printer paper/spine calculations.

## OD-014 — Footnotes, references, and indexes

- Status: footnotes assumed MVP; references/indexes unresolved.
- Provisional behavior: page-bottom footnotes with automatic flow; endnotes may be an option later.

## OD-015 — One-time purchase behavior

- Status: Resolved — see ADR-0010
- Needed: paid app vs in-app permanent unlock, family/library behavior, offline license grace period, refunds, reinstall restoration, and sideload behavior.
- Product constraints: no export watermark and no account requirement.

## OD-016 — Backup and local history

- Status: manual backup is required; history depth unresolved.
- Provisional default: portable project package plus rolling automatic local recovery snapshots subject to a storage budget.

## OD-017 — Performance limits

- Status: must be set after prototypes.
- Product language should say “designed for large books,” not “unlimited.”
- Required benchmark fixtures: 10, 200, and 1,000 pages with representative fonts and assets.

## OD-018 — Oob2 Designer workflow research

- Status: user research needed.
- Needed: screenshots, expected actions, advantages, pain points, and file/export behavior used by scholars.
- Constraint: learn from workflows without copying protected design or branding.

## Decision process

When an item is resolved:

1. create an ADR in `docs/decisions/` using the template;
2. include evidence, alternatives, and consequences;
3. change this item's status and link the ADR;
4. update affected requirements/work orders;
5. add or update verification tests.

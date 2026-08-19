# Delivery roadmap

## 1. Delivery method

Build the product through vertical, testable increments. Do not attempt the complete rich-text editor, pagination engine, and PDF exporter simultaneously. Each phase has an exit gate and produces evidence that reduces the largest technical risks.

## Phase 0 — Requirements and technical validation

Goals:

- validate target printing-press requirements;
- obtain properly licensed candidate Urdu and Arabic fonts;
- choose minimum Android version and baseline devices;
- prototype React Native RTL text entry and selection;
- prototype text shaping/measurement and PDF glyph output;
- choose database, editor foundation, and PDF approach through ADRs.

Exit gate:

- reference Urdu/Arabic fixture renders acceptably on screen and PDF;
- fonts can legally be distributed or a font-pack plan exists;
- screen/PDF measurements are reconcilable;
- at least two representative Pakistani presses review sample PDF files;
- architecture ADRs are approved.

No broad feature development should proceed if this gate fails.

## Phase 1 — Application foundation

Deliver:

- React Native TypeScript project;
- Android debug/release build configuration;
- navigation shell;
- design tokens and localization foundation;
- error boundaries and typed error model;
- test commands and CI;
- performance fixture framework.

Exit gate: clean build, lint, typecheck, unit/component smoke tests, Android launch, Urdu/RTL shell demonstration.

## Phase 2 — Project model and safe local storage

Deliver:

- versioned book domain model;
- local repositories and migrations;
- project list/create/rename/duplicate/delete;
- atomic asset directories;
- autosave and recovery foundation;
- project package backup/restore skeleton.

Exit gate: persistence, migration, interruption, and recovery tests pass without data loss.

## Phase 3 — Outline and plain structured writing

Deliver:

- book/part/chapter/section hierarchy;
- add, rename, reorder, duplicate, and delete;
- lazy content loading;
- plain Urdu/Arabic paragraph editing;
- editing-location restoration;
- basic undo/redo command framework.

Exit gate: representative users can create and navigate a 200-chapter fixture; typing remains responsive on baseline hardware.

## Phase 4 — Typography and formatting

Deliver:

- font registry and licensed bundled fonts;
- safe custom-font import;
- character and paragraph formatting;
- reusable styles with local overrides;
- copy/paste formatting;
- lists and multilevel numbering;
- typography warning system.

Exit gate: approved script fixtures pass; formatting round-trips through persistence and undo/redo.

## Phase 5 — Pagination and print preview

Deliver:

- page specifications and physical units;
- deterministic text measurement pipeline;
- automatic page flow;
- break, widow/orphan, and keep rules;
- headers, footers, numbers, and RTL spreads;
- incremental paginated preview.

Exit gate: golden pagination suite passes and local edits repaginate within the approved performance budget.

## Phase 6 — Book elements and media

Deliver:

- front matter and generated contents;
- footnotes;
- images and captions;
- simple tables, shapes, borders, and blank pages;
- anchored media by default;
- advanced positioning only where safe.

Exit gate: elements paginate without loss/overlap in required fixtures; accessibility and small-screen usability review passes.

## Phase 7 — Professional PDF and sharing

Deliver:

- preview/PDF shared page-scene rendering;
- embedded fonts and searchable vector text;
- full book, selected nodes, page range, and single-page export;
- image-quality and missing-font validation;
- streaming/background export with progress/cancel;
- Android share/save/print integration.

Exit gate: structural PDF tests, long-book memory tests, reader compatibility checks, and physical press validation pass.

## Phase 8 — Productivity and recovery

Deliver:

- find/replace;
- word and document statistics;
- robust project backup/restore;
- local version recovery if approved;
- import of plain text;
- limited PDF text extraction if validated.

Exit gate: destructive and recovery workflows pass E2E and usability testing.

## Phase 9 — Purchase and release hardening

Deliver:

- one-time Play Store purchase/licensing behavior;
- purchase restoration;
- onboarding and help in supported UI languages;
- accessibility audit;
- migration rehearsal;
- release performance, storage, and crash hardening;
- privacy policy and store materials.

Exit gate: release checklist passes on minimum and target devices with network disabled and enabled.

## Later validated phases

- scanned-PDF OCR;
- advanced references/indexes;
- complete cover/spine generation;
- certified PDF/X or CMYK workflows;
- optional online services;
- iOS or other platforms.

These items must not be smuggled into the MVP without scope approval.

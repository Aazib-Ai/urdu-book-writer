# Testing and quality strategy

## 1. Purpose

The app handles valuable manuscripts and produces print files. Tests are product requirements, not optional engineering cleanup. Every work order must add the lowest-level tests that prove behavior and higher-level tests for critical user paths.

## 2. Test levels

### 2.1 Unit tests

Use for framework-independent domain behavior:

- hierarchy rules and reordering;
- style resolution and local overrides;
- command and undo inversion;
- page-size and physical-unit conversions;
- line/page break decisions;
- export range selection;
- validation and error mapping;
- search statistics;
- data migration transformations.

Tests must be deterministic and avoid real time, random IDs, locale defaults, and device metrics unless injected.

### 2.2 Component and hook tests

Use React Native Testing Library for:

- interaction and focus behavior;
- accessibility roles, names, states, and touch actions;
- progressive disclosure of advanced controls;
- RTL layouts;
- loading, empty, failure, and recovery states;
- confirmation for destructive operations;
- preservation of state across supported navigation changes.

Test user-visible behavior rather than component internals.

### 2.3 Repository integration tests

Test the real persistence adapter against an isolated local database or supported test environment:

- create/read/update/delete;
- transactions and rollback;
- ordered hierarchy operations;
- autosave coalescing;
- migration from every supported schema version;
- interrupted writes;
- missing/corrupt assets;
- restore conflicts and insufficient storage.

### 2.4 Native contract and instrumentation tests

Every Android native module requires:

- validation of JS inputs;
- stable typed outputs/errors;
- Unicode boundary cases;
- cancellation and lifecycle behavior;
- large streamed operation behavior;
- instrumentation tests using supported minimum and target Android APIs.

### 2.5 End-to-end tests

Use an approved React Native Android E2E tool. Required smoke journeys include:

1. launch offline and create a book;
2. add/reorder chapters and reopen the project;
3. enter Urdu and Arabic text with diacritics;
4. apply formatting, undo, and redo;
5. preview pages and navigate from outline to content;
6. export a selected chapter and the entire book;
7. close/restart during autosave and verify recovery;
8. back up, delete the test project, and restore it;
9. complete core actions with Urdu UI and TalkBack labels.

E2E tests should use stable test IDs only where accessibility-based selection is insufficient.

## 3. Typography fixture suite

Maintain approved UTF-8 fixtures containing:

- Urdu Nastaliq ligatures and joining forms;
- Arabic with complete and partial diacritics;
- Quranic marks and combining characters;
- Urdu punctuation and numerals;
- Arabic-Indic and Latin numbers;
- mixed Urdu/Arabic paragraphs;
- long unbreakable sequences;
- parentheses, quotations, slashes, and neutral bidi characters;
- zero-width joiner/non-joiner cases;
- copied text with normalization differences;
- footnote markers and superscripts.

Each supported font needs metadata and rendering coverage. Never normalize away meaningful distinctions without an explicit decision and tests.

## 4. Pagination golden tests

A golden pagination fixture consists of:

- versioned project input;
- exact font files or immutable font checksums;
- page specification;
- renderer version;
- expected page count;
- expected block/line locations;
- expected overflow and warning list;
- optional reference page images/PDF.

Golden changes require review. Agents must explain whether a difference is an intentional improvement, a font/renderer update, or a regression.

Required cases include headings near page ends, orphan/widow rules, keep-with-next, oversized images, tables crossing pages, footnote overflow, explicit page breaks, right-to-left spreads, section-specific numbering, and blank-page insertion.

## 5. PDF validation

PDF tests must verify structure, not only that a file exists:

- correct page size in points;
- correct page count and order;
- embedded required fonts;
- searchable/selectable Unicode text when supported by the chosen engine;
- vector text rather than page-sized raster images;
- image resolution warnings and expected placement;
- links/bookmarks/table-of-contents destinations if implemented;
- metadata and no application watermark;
- deterministic output semantics where timestamps/IDs are normalized;
- successful opening in multiple independent PDF readers;
- representative physical print comparison.

Professional press claims require external acceptance testing with documented presses and settings.

## 6. Performance tests

Define benchmark fixtures rather than claiming unlimited size:

- Small: 10 pages, minimal assets.
- Medium: 200 pages, headings, footnotes, and images.
- Large: 1,000 pages or the agreed product limit, with realistic script distribution and assets.
- Stress: deliberately oversized/corrupt inputs used to verify graceful failure.

Measure on the agreed minimum device:

- cold start and project open;
- chapter switch;
- keystroke-to-visible-update latency;
- autosave duration and dropped frames;
- pagination time after local and global changes;
- preview navigation;
- peak memory during full PDF export;
- backup and restore time.

Budgets must be finalized after prototype measurement. Results should be saved as artifacts or a benchmark report.

## 7. Data-loss and resilience tests

Mandatory scenarios:

- force stop during autosave;
- process death while importing an image/font;
- process death during backup/export;
- full storage;
- revoked file permission;
- missing custom font;
- corrupted database or project package;
- incompatible future package version;
- low-memory cache eviction;
- app upgrade through each migration;
- repeated undo/redo around autosave boundaries.

The expected outcome is explicit: recover last safe content, preserve originals, explain the problem, and offer a non-destructive next action.

## 8. Accessibility and usability validation

Automated checks supplement, not replace:

- TalkBack traversal on core screens;
- 48dp minimum interactive targets unless an approved exception exists;
- readable contrast;
- large Android font/display scaling;
- external keyboard editing and focus order where supported;
- RTL mirroring without mirroring direction-sensitive content controls incorrectly;
- usability sessions with representative non-technical scholars.

## 9. Required commands and CI

The foundation work order must create stable commands equivalent to:

```text
format:check
lint
typecheck
test
test:integration
test:android
test:e2e
build:android
```

Exact package-manager syntax will be chosen during scaffolding. Agents must run the smallest relevant tests during development and all required work-order quality gates before completion.

## 10. Defect policy

Every production defect receives a regression test at the closest reliable layer. A flaky test is a defect: quarantine is temporary, must have an owner/reason, and cannot hide a core manuscript or export path.

# React Native technical architecture

## 1. Architectural goals

The architecture must support a large offline document, deterministic print layout, correct Urdu/Arabic rendering, reliable recovery, and feature delivery by multiple small coding agents without tight coupling.

## 2. Required platform approach

- Application framework: React Native.
- Language: TypeScript with `strict` enabled.
- First platform: Android.
- Recommended bootstrap: Expo development tooling with prebuild/custom development client, not a permanently managed-only workflow. This retains React Native productivity while allowing audited Android native modules.
- Native implementation language: Kotlin when a native Android module is required.
- UI: React Native components with a documented design-system layer.

The initial scaffold work order must confirm currently supported stable versions. Do not copy version numbers from this planning document.

## 3. Layer boundaries

```text
Presentation
  Screens, components, navigation, accessibility, localized UI

Application
  Use cases, commands, undo/redo coordination, autosave, import/export jobs

Domain
  Book model, styles, validation, layout inputs, immutable transformations

Infrastructure
  Local database, project packages, file system, font registry, telemetry opt-in

Rendering
  Text measurement, shaping adapter, pagination, preview scene, PDF scene

Platform adapters
  Android file picker, printing, purchases, native shaping/PDF modules
```

Dependencies point inward. Domain code must not import React, React Native, database, file-system, or PDF libraries.

## 4. Feature-oriented source structure

The scaffold should use a structure equivalent to:

```text
src/
  app/                 composition, providers, navigation
  design-system/       tokens and reusable controls
  domain/              framework-independent types and rules
  features/
    projects/
    outline/
    editor/
    styles/
    typography/
    pagination/
    preview/
    media/
    search/
    export/
    settings/
    purchase/
  infrastructure/
    database/
    files/
    fonts/
    logging/
  native/              typed JS facades over native modules
  localization/
  test-support/
```

Tests should be colocated for focused unit behavior, with broader integration and end-to-end suites in dedicated top-level directories.

## 5. State ownership

Use three explicit categories:

1. Persistent project state: canonical book data accessed through repositories and application use cases.
2. Editing session state: selection, composition, open node, uncommitted operation, undo grouping.
3. Ephemeral UI state: dialogs, sheets, active tool, zoom, transient notifications.

Do not store the entire book in a global React state atom. Load the active structural unit and lightweight outline metadata. State-library selection requires an ADR and a prototype proving typing does not rerender unrelated screens.

## 6. Persistence

A transactional local database is recommended for project metadata, hierarchy, blocks, styles, and operation records. Large images, imported fonts, previews, backups, and generated files belong in project-scoped file storage with references in the database.

Persistence must provide:

- stable IDs independent of titles and positions;
- schema versioning and tested migrations;
- ordered hierarchy without rewriting the entire book on reorder;
- atomic commits or recoverable journals;
- debounced background autosave;
- crash-safe asset import;
- explicit project package export and restore;
- storage-space checks and meaningful failures.

The database library must be chosen through a benchmark/ADR. Candidates must support the current React Native architecture, Android, transactions, migrations, and maintained releases.

## 7. Editor architecture

Do not assume a generic HTML rich-text editor is sufficient. The editor must be selected after a prototype covering:

- Urdu Nastaliq and Arabic text entry;
- Android IME composition;
- diacritics and mixed font runs;
- selection and caret behavior in RTL text;
- paragraph formatting;
- copying and pasting styled content;
- performance with a long chapter;
- serializing to the canonical block model;
- deterministic measurement inputs for pagination.

The canonical data must not be an opaque editor-specific blob. If an embedded editor representation is used, provide lossless conversion and versioning.

## 8. Rendering and pagination

Use one canonical layout-scene model for both print preview and PDF export. A page scene contains measured text runs and graphical primitives in physical units. Preview scales that scene to screen pixels; PDF serializes it to page coordinates.

Required pipeline:

```text
Book snapshot
  -> resolve styles and fonts
  -> shape and measure text
  -> build lines and paragraphs
  -> flow blocks through page frames
  -> apply headers, footers, footnotes, and page rules
  -> emit immutable page scenes
  -> render preview or PDF
```

Pagination must be deterministic, cancellable, incremental, and cacheable. Cache keys include content revision, style revision, font identity, page specification, and renderer version.

## 9. Native modules

Use native modules only behind narrow typed interfaces. Likely investigation areas are:

- exact Android text shaping and glyph metrics;
- embedded-font PDF creation;
- robust file streaming and print integration;
- image color/metadata processing.

Every native module requires unit tests where possible, Android instrumentation tests, JS contract tests, lifecycle/error handling, and an ADR explaining why a maintained React Native library was insufficient.

## 10. Background work and memory

Long-running pagination, PDF generation, import, backup, and font validation must not block the JS interaction loop. Implement jobs with progress and cancellation. Stream data rather than constructing a complete large PDF or project archive in memory.

Images require thumbnails and bounded decode sizes. Chapters and page scenes require bounded caches. Memory-pressure signals must release recreatable cache data without losing edits.

## 11. Error model

Infrastructure and native errors must map to typed application errors with:

- stable machine-readable code;
- localized user message;
- safe recovery action;
- developer context without private document content;
- original cause retained for local diagnostics where safe.

Never expose raw native stack traces to users.

## 12. Localization and directionality

UI strings must be externalized from the first commit. Screen layout direction follows the chosen app language. Document direction belongs to document/style data and must not be inferred from UI direction. Numeric values and file names require deliberate bidi isolation.

## 13. Observability and privacy

The core app works without analytics. Local structured logs may record event names, durations, revision IDs, page counts, and error codes, but not book text. Any future remote diagnostics must be optional and separately consented.

## 14. Continuous quality gates

The project should provide scripts for formatting, linting, TypeScript checks, unit tests, integration tests, Android build, and end-to-end smoke tests. CI must run deterministic non-device checks on every change and Android checks for relevant branches/releases.

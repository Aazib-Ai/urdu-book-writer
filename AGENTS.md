# Instructions for coding agents

These rules apply to every implementation task in this repository.

## 1. Read before changing code

Before starting a task, read:

1. this file;
2. the assigned work order;
3. every document listed under that work order's `Required reading` section;
4. the implementation and tests of directly related modules.

Do not implement from the work-order title alone.

## 2. Scope discipline

- Implement only one approved work order at a time.
- Do not add adjacent features “while you are there.”
- Do not silently change product behavior, data formats, or architecture.
- If a requirement is unclear, consult `docs/09-open-decisions.md`. Use a documented provisional default only when one exists.
- Record a new decision in `docs/decisions/` before introducing a major dependency, native module, file format, database migration strategy, or rendering approach.
- Never replace React Native with another application framework.

## 3. Technology rules

- Use React Native and TypeScript in strict mode.
- Android is the only required platform for the first release.
- Keep business and document-domain logic independent of React components and native APIs.
- Prefer deterministic pure functions for layout calculations and transformations.
- Hide storage, PDF, font, file-system, purchase, and native platform APIs behind typed interfaces.
- A native Android module is acceptable only when a JavaScript/React Native implementation cannot satisfy measured correctness or performance requirements.
- Do not add a dependency without documenting why existing code or dependencies are insufficient.
- Pin dependencies and verify their licenses, maintenance status, Android support, offline behavior, and effect on application size.

## 4. Product principles

Implementation decisions must prioritize:

1. correctness of Urdu and Arabic text;
2. preservation of user work;
3. print and PDF fidelity;
4. usability for non-technical scholars;
5. performance on low-end Android phones;
6. advanced capability without cluttering the default interface.

Never trade data safety or PDF correctness for visual polish.

## 5. User experience rules

- Primary workflows must work offline and without an account.
- Primary actions must be understandable in Urdu-localized UI and should not rely on unexplained icons.
- Use progressive disclosure: common controls first, advanced controls behind an explicit action.
- Avoid desktop-style toolbars compressed onto a phone.
- Preserve the user's editing position, selection, active chapter, and zoom whenever possible.
- Destructive operations require clear confirmation and, where practical, an undo path.
- Long operations require progress, cancellation when safe, and actionable errors.
- Accessibility labels and minimum touch-target sizes are mandatory.

## 6. Data safety

- Never mutate the canonical project without a recoverable transaction or atomic write strategy.
- Autosave must not block typing.
- File-format changes require versioning and migration tests.
- Preserve unknown fields when practical to improve forward compatibility.
- Do not delete local projects, assets, fonts, or backups during migration unless the user explicitly confirms it.
- Simulate interrupted writes and corrupted files in tests for persistence work.

## 7. Testing is part of every feature

A work order is incomplete until its tests pass. At minimum:

- pure domain logic: unit tests;
- React hooks/components: React Native Testing Library tests;
- persistent data: repository integration and migration tests;
- critical Android workflows: end-to-end tests on an emulator or device;
- RTL/typography/layout/PDF: deterministic fixtures, golden outputs, or screenshot comparison where appropriate;
- bug fixes: a failing regression test written before or with the fix.

Do not weaken assertions, delete meaningful tests, or overuse snapshots merely to make a suite pass.

## 8. Required completion report

When finishing a work order, report:

- work-order identifier;
- files changed;
- behavior implemented;
- tests added and exact commands run;
- measured performance where required;
- known limitations;
- documentation or decisions updated.

Do not claim a command passed unless it was run successfully.

## 9. Definition of done

A task is done only when:

- all work-order acceptance criteria are met;
- tests for normal, edge, error, RTL, and persistence cases exist as applicable;
- lint, type checking, and relevant tests pass;
- no new unexplained warnings are introduced;
- user-facing strings are localizable;
- accessibility requirements are implemented;
- performance budgets are respected or measured exceptions are documented;
- docs accurately describe the delivered behavior.

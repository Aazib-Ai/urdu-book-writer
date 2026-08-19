# WO-018: Accessibility, resilience, and performance hardening

- Status: Blocked pending core feature completion
- Phase: 9
- Dependencies: WO-005 through WO-017

## Objective

Validate and harden the complete core product on agreed low-end Android devices and with representative scholars before release gating.

## Required reading

- `AGENTS.md`
- all product/domain/architecture/testing documents
- completion reports and known limitations from WO-005 through WO-017

## Scope

- Audit TalkBack names, order, states, headings, dialogs, editor controls, and alternatives to gestures.
- Audit 48dp targets, contrast, Android font/display scaling, narrow screens, landscape, external keyboard, and lifecycle changes.
- Run small/medium/large/stress benchmark suite on baseline and target devices.
- Profile JS/UI/native threads, rerenders, database queries, shaping/layout caches, image decoding, and export memory.
- Fix measured bottlenecks without changing canonical behavior.
- Exercise process death, low memory, full storage, corrupted files, permission revocation, and migrations.
- Conduct task-based usability sessions with representative non-technical scholars in Urdu.
- Resolve critical/high defects and document accepted lower-severity limitations.

## Tests and evidence

- Automated accessibility checks where supported plus manual TalkBack report.
- Device/OS matrix results.
- Before/after performance traces and exact fixture/checksum.
- Full resilience scenario report from testing strategy.
- Usability protocol, anonymized outcomes, completion/error rates, and prioritized fixes.
- Full relevant unit/integration/instrumentation/E2E suite.

## Acceptance criteria

- Core create/write/organize/preview/export/backup tasks are completable with localized UI and documented accessibility support.
- Approved performance budgets pass on minimum hardware or an exception is explicitly approved.
- No known critical data-loss, text-corruption, or PDF-correctness defect remains.
- Large-project behavior degrades through progress/lazy loading, not crashes or silent loss.
- Logs and reports contain no manuscript text.

## Out of scope

New product features, visual redesign without usability evidence, cloud analytics, and iOS optimization.

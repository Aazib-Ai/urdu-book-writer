# WO-000: Validate technical risks

- Status: Ready
- Phase: 0
- Dependencies: none

## Objective

Produce throwaway or isolated prototypes and evidence for decisions that could make the product infeasible: Android Urdu/Arabic editing, text shaping/measurement, PDF output, fonts, database/editor choices, and press compatibility.

## Required reading

- `AGENTS.md`
- `docs/00-product-requirements.md`
- `docs/03-urdu-arabic-typography.md`
- `docs/04-pagination-and-print.md`
- `docs/05-pdf-and-file-formats.md`
- `docs/06-technical-architecture.md`
- `docs/07-testing-strategy.md`
- `docs/09-open-decisions.md`

## Tasks

1. Select current candidate React Native bootstrap approaches and document compatibility with custom Kotlin modules.
2. Build a minimal Android prototype for entering/editing fixture Urdu and Arabic text with Android IME composition, selection, copy/paste, and mixed runs.
3. Compare candidate editor foundations against OD-008 criteria.
4. Shape and measure approved text with candidate screen/PDF approaches; record line metrics and glyph/cluster behavior.
5. Generate sample multi-page PDFs containing approved fixtures, embedded fonts, searchable text, diacritics, and vector elements.
6. Inspect generated PDFs with at least one independent parser and multiple viewers.
7. Gather candidate font licenses/checksums and reject fonts that cannot legally be bundled/embedded.
8. Benchmark candidate local databases for transactions, migrations, and loading a representative outline/content fixture.
9. Ask representative Pakistani printing presses to review sample page sizes and PDFs; record exact feedback.
10. Create ADRs for accepted bootstrap, editor direction, database, shaping/layout, and PDF direction.

## Deliverables

- Prototype code isolated from production or clearly marked disposable.
- UTF-8 fixture corpus and immutable candidate-font checksums.
- Comparison matrix with pass/fail evidence.
- PDF samples and parser/preflight reports.
- Device and press-research report.
- ADRs resolving OD-002, OD-008, OD-009, OD-010, and as much of OD-003/004/006/007 as evidence permits.

## Tests and measurements

- Script preservation round-trip for every fixture.
- Screenshot captures on at least baseline and target devices.
- Selection/caret manual test notes for key sequences.
- Extracted PDF text compared with source.
- Embedded-font verification.
- Preview/PDF line-break and placement comparison.
- Candidate database benchmark with documented fixture size.
- Peak memory and duration for a representative 100-page prototype export.

## Acceptance criteria

- At least one credible path supports correct text entry and preserves canonical Unicode.
- At least one PDF path produces vector, embedded-font Urdu/Arabic output with documented extraction behavior.
- The chosen architecture can use custom Android modules while remaining React Native.
- Font licensing risks are documented rather than assumed.
- Blocking decisions are represented by accepted ADRs or explicitly leave the dependent work blocked.
- No prototype result is promoted to production without normal engineering/tests in later work orders.

## Out of scope

Production UI, complete pagination, general formatting, cloud services, OCR, and release configuration.

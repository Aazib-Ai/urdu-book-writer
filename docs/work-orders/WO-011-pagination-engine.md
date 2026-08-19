# WO-011: Implement deterministic pagination

- Status: Blocked pending typography and rendering foundations
- Phase: 5
- Dependencies: WO-000, WO-003, WO-009, WO-010

## Objective

Transform an immutable styled book snapshot into deterministic printable page scenes using physical units, correct RTL shaping, flow rules, incremental invalidation, and source mappings.

## Required reading

- `AGENTS.md`
- `docs/02-document-model.md`
- `docs/03-urdu-arabic-typography.md`
- `docs/04-pagination-and-print.md`
- `docs/07-testing-strategy.md`
- accepted shaping/PDF ADRs

## Scope

Implement in testable stages:

1. physical units, page frames, mirrored margins, and RTL side calculation;
2. resolved/shaped text run input contract;
3. line construction and paragraph boxes;
4. block flow and spacing;
5. explicit breaks, keep-with-next/together, widows, and orphans;
6. section boundaries and intentional blank pages;
7. immutable page-scene primitives and source ranges;
8. blocking errors and layout warnings;
9. revision-based incremental invalidation, cancellation, and bounded caches.

Footnotes, generated contents, media, and page furniture may use extension points and land in later work orders; do not fake them here.

## Tests

- Unit tests for unit conversions, page side, line/block fitting, and each break rule.
- Golden fixtures for Nastaliq, Arabic diacritics, mixed content, headings at page ends, long paragraphs, explicit breaks, and section starts.
- Determinism across repeated runs.
- Cancellation and obsolete-revision result rejection.
- Cache invalidation for local content, global style/font, and page-spec changes.
- Stress and memory benchmark using 10/200/1,000-page fixtures.
- No clipping/overflow without a reported warning/error.

## Acceptance criteria

- Identical inputs and renderer version produce identical page decisions.
- No device pixel, preview size, UI language, or clock input affects print layout.
- Page scenes contain enough information for both preview and PDF.
- Changing a local paragraph reuses unaffected work where valid and does not block typing.
- All overflows and missing layout inputs are explicit.
- Benchmark results and known complexity limits are documented.

## Out of scope

React preview UI, final PDF file writing, arbitrary special-page editor, and unsupported press color standards.

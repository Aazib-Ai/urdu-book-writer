# WO-013: Implement page furniture and generated book matter

- Status: Blocked pending WO-011 and WO-012
- Phase: 6
- Dependencies: WO-011, WO-012

## Objective

Support complete-book structures: headers, footers, page numbering, front matter, page-bottom footnotes, blank pages, and generated table of contents.

## Required reading

- `AGENTS.md`
- `docs/02-document-model.md`
- `docs/03-urdu-arabic-typography.md`
- `docs/04-pagination-and-print.md`

## Scope

- Header/footer templates with book/chapter/section/author/page fields.
- First/right/left/blank variants and suppression policies.
- Numbering sequences, restart/continue/hidden display, approved numeral styles.
- Section start rules and intentional blank pages.
- Front/back matter node roles and starter presets.
- Footnote references, definitions, numbering, page-bottom flow, continuation behavior, and errors.
- Generated table of contents using final source destinations/page labels with convergent repagination.
- UI to configure common choices and preview them without exposing raw template syntax.

## Tests

- Header/footer variant selection for RTL page sides.
- Long running title overflow behavior.
- Number restart/continue/hidden/front-main transitions.
- Footnotes: multiple, long, continued, missing, oversized, and near page boundary.
- TOC generation, destination stability, page-number convergence, and cycle termination.
- Blank-page insertion and header/number suppression.
- Undo/persistence and pagination golden fixtures.
- Accessible configuration UI tests.

## Acceptance criteria

- Furniture never overlaps body without an explicit blocking result.
- Footnote algorithm always terminates and preserves reference content.
- Generated content is distinguishable from user-authored content and safely refreshable.
- TOC page labels and destinations match final accepted pagination.
- Defaults produce conventional readable book pages without manual configuration.

## Out of scope

Advanced scholarly index generation, bibliography management, nested footnotes, and full press cover/spine.

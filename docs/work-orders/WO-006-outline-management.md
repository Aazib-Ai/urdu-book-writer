# WO-006: Implement outline management

- Status: Blocked pending WO-004 and WO-005
- Phase: 3
- Dependencies: WO-004, WO-005

## Objective

Let users organize and navigate large books through a flexible, fast, accessible hierarchy without loading the whole manuscript.

## Required reading

- `AGENTS.md`
- `docs/01-user-experience.md`
- `docs/02-document-model.md`
- `docs/06-technical-architecture.md`

## Scope

- Render a virtualized outline for part, chapter, section, content-unit, front/back matter, and special-page roles.
- Add child/sibling through explicit labeled options.
- Rename, duplicate subtree, include/exclude from output, and recoverably delete.
- Collapse/expand and persist expansion state separately from canonical book structure.
- Dedicated reorder mode with drag-and-drop plus accessible move commands.
- Search by title and jump to result.
- Highlight active editing node and navigate without losing pending edits.
- Preserve stable IDs and descendants on move.
- Enforce depth, cycle, and role constraints from the domain.

## Tests

- Add/rename/duplicate/move/delete at root and nested levels.
- Reject cycles, invalid parents, excessive depth, and illegal role combinations.
- Preserve descendant order and content references.
- Persist/reload outline and UI expansion state.
- Search Urdu titles and mixed numeric labels.
- Virtualized rendering behavior with a large fixture.
- Accessibility alternatives for drag operations.
- E2E: create a multi-level book, reorder chapters, restart, and verify order/content.

## Acceptance criteria

- Operations are transactional and undo-ready even if full undo UI arrives later.
- Reordering does not rewrite unrelated content aggregates.
- Large fixture navigation meets the provisional performance target recorded by the work order.
- Delete clearly states subtree impact and follows recovery policy.
- No manuscript text is loaded merely to render outline titles.

## Out of scope

Content editing, automatic chapter numbering layout, generated table of contents, and collaboration.

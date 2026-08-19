# WO-010: Implement styles and formatting

- Status: Blocked pending WO-007, WO-008, and WO-009
- Phase: 4
- Dependencies: WO-007, WO-008, WO-009

## Objective

Provide powerful character/paragraph formatting and reusable styles through a simple progressive interface, while preserving local overrides and undo behavior.

## Required reading

- `AGENTS.md`
- `docs/01-user-experience.md`
- `docs/02-document-model.md`
- `docs/03-urdu-arabic-typography.md`

## Scope

- Apply named paragraph and character styles.
- Create, rename, duplicate, edit, and delete custom styles with reference-safe behavior.
- Resolve inherited styles and local overrides according to the canonical order.
- Common controls: font, size, supported emphasis, text/background color, alignment, line spacing.
- Advanced controls: paragraph spacing/indentation, direction, borders, opacity, flow rules, and only renderer-supported effects.
- Reset selected properties or all local formatting to style.
- Copy/paste formatting with clear active/cancel state.
- Lists and multilevel numbering with deterministic model operations.
- Mixed-selection states and safe numeric validation.
- Every operation integrates with undo/redo and autosave.

## Tests

- Style resolution/inheritance and cycle defense.
- Local overrides survive base-style edits; non-overridden properties update.
- Delete referenced style requires replacement or safe fallback.
- Character/paragraph range application across Unicode clusters and multiple blocks.
- Copy/paste formatting and reset behavior.
- Mixed selection controls.
- Undo/redo and persistence round-trip.
- Component tests for common/advanced disclosure, RTL order, accessibility, and selection preservation.
- Render fixtures for valid/invalid line-height, opacity, border, and list combinations.

## Acceptance criteria

- Users can make one heading different without breaking the reusable heading style system.
- Unsupported PDF effects are not exposed as if supported.
- Opening a formatting sheet does not destroy selection.
- Domain style behavior remains independent of UI components.
- Normal body formatting requires no desktop-style toolbar.

## Out of scope

Full pagination, arbitrary text-on-path, poster-focused effects, spell checking, and online style packs.

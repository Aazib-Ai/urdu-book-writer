# WO-007: Implement the Urdu/Arabic editor core

- Status: Blocked pending prototype and core dependencies
- Phase: 3
- Dependencies: WO-000, WO-003, WO-004, WO-006

## Objective

Implement reliable plain structured editing for one lazily loaded content unit, preserving Unicode, RTL caret/selection behavior, Android IME composition, and editing location.

## Required reading

- `AGENTS.md`
- `docs/01-user-experience.md`
- `docs/02-document-model.md`
- `docs/03-urdu-arabic-typography.md`
- accepted editor ADR and WO-000 evidence

## Scope

- Load/edit one chapter or section content document at a time.
- Support paragraph and heading blocks initially.
- Insert, replace, split, merge, paste, select, and delete Urdu/Arabic text.
- Preserve combining marks, ZWJ/ZWNJ, grapheme boundaries, and logical order.
- Handle Android IME composition without premature save/command fragmentation.
- Map editor representation to canonical blocks losslessly.
- Restore stable caret/selection and scroll position.
- Show truthful save status from WO-004.
- Provide hooks for future formatting and undo commands without implementing all formatting.
- Handle navigation with pending composition/save safely.

## Tests

- Unit tests for editor-to-domain operations and position conversions.
- Fixture round-trip for all typography cases.
- Component tests for paragraph/heading operations, focus, selection contracts, loading/error state.
- Android instrumentation/manual matrix for at least approved keyboards and OS versions.
- Paste mixed Urdu/Arabic/numbers/punctuation and reopen project.
- Long-chapter typing benchmark on baseline hardware.
- Process death/restart recovery around active editing.

## Acceptance criteria

- Canonical text matches entered/pasted logical Unicode.
- No text reversal or presentation-form conversion is used.
- Common selection, deletion, and navigation operations behave acceptably in RTL tests.
- Typing remains within the provisional latency budget and does not rerender unrelated outline/project UI.
- Switching chapters does not lose committed text or editing location.
- Known editor/platform limitations are documented with reproducible fixtures.

## Out of scope

Complete formatting controls, page-edge editing, full-book pagination, spell checking, AI assistance, and English-focused composition.

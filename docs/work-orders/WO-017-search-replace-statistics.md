# WO-017: Implement search, replace, and statistics

- Status: Blocked pending WO-007 and WO-008
- Phase: 8
- Dependencies: WO-007, WO-008

## Objective

Provide fast, Unicode-safe navigation and editing across large books, plus understandable word/document statistics, without loading the full manuscript into React state.

## Required reading

- `AGENTS.md`
- `docs/01-user-experience.md`
- `docs/02-document-model.md`
- `docs/03-urdu-arabic-typography.md`

## Scope

- Search current content unit or entire book.
- Stream/index results with outline location and safe snippets.
- Navigate result to stable editor location.
- Replace one and replace all with preview/count and one grouped recoverable operation.
- Literal search first; case/normalization/diacritic options only when behavior is explicit.
- Word, character, paragraph, chapter, and selected-range statistics using documented Urdu/Arabic token rules.
- Update indexes incrementally after revisions; never expose stale replace targets as current.

## Tests

- Urdu, Arabic, combining marks, ZWJ/ZWNJ, punctuation, numbers, mixed scripts, and normalization variants.
- Search across block/content-unit boundaries according to documented rules.
- Replace one/all, undo, autosave, stale revision, and cancellation.
- Large fixture response/memory benchmark.
- Statistics fixture with independently reviewed expected counts.
- Accessibility and RTL result navigation.

## Acceptance criteria

- Search never mutates canonical text through normalization.
- Replace-all is revision-safe and cannot overwrite newer edits based on stale results.
- Counting rules are documented in user-facing help where ambiguity matters.
- Whole-book operations do not require mounting/loading all content in the editor.
- AI writing and spell checking are not introduced.

## Out of scope

Semantic search, AI assistance, grammar/spell checking, web search, and collaborative results.

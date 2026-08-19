# WO-003: Implement the canonical document domain

- Status: Blocked pending WO-001
- Phase: 2
- Dependencies: WO-001

## Objective

Implement framework-independent TypeScript types, invariants, commands, and serializers for complete book projects without choosing persistence or editor UI behavior.

## Required reading

- `AGENTS.md`
- `docs/00-product-requirements.md`
- `docs/02-document-model.md`
- `docs/03-urdu-arabic-typography.md`
- `docs/04-pagination-and-print.md`
- `docs/05-pdf-and-file-formats.md`

## Scope

- Define branded/opaque IDs and revision types.
- Define project manifest, outline nodes, content documents, text blocks/runs, style sheet, page/section settings, header/footer templates, footnotes, and asset records.
- Define unit-safe physical measurements and validated constructors.
- Implement hierarchy/style/content invariants.
- Define versioned serialized DTOs separately from runtime domain types.
- Implement current-version serialization/deserialization with typed validation errors.
- Preserve unknown fields according to the chosen forward-compatibility policy.
- Provide immutable operations for create, rename, insert, move, and remove where domain-level.

## Tests

- Valid construction and serialization round-trip.
- Cycle, missing reference, duplicate ID, invalid range, invalid dimension, non-finite value, and unsupported-version rejection.
- Outline subtree movement and ordering.
- Style inheritance and cycle rejection.
- Attributed-run boundary handling with surrogate pairs, grapheme clusters, and combining marks.
- Unknown optional-field preservation behavior.
- Property-based tests for suitable hierarchy/serialization invariants if the approved toolchain supports them.

## Acceptance criteria

- Domain package imports no React, React Native, storage, database, UI, or PDF module.
- No broad `string` is used where an ID/unit/value object prevents category errors.
- Unicode text round-trips byte-for-byte unless an explicit tested normalization decision says otherwise.
- Invalid data returns actionable typed errors and does not partially construct an aggregate.
- Tests cover normal, edge, and malformed cases.

## Out of scope

Database adapters, editor components, pagination algorithms, actual font parsing, and PDF serialization.

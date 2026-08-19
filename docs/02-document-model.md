# Canonical document model

## 1. Purpose

The canonical model must represent a complete book independently of the editor UI, database, and PDF library. It must preserve content, formatting intent, hierarchy, unknown future fields where practical, and source-to-page mapping.

All examples are conceptual. Exact TypeScript types are defined and versioned in the domain-model work order.

## 2. Aggregate boundaries

A `BookProject` owns metadata and references to independently loadable units. Do not deserialize every paragraph and asset merely to display the project list or outline.

Conceptual aggregates:

- `ProjectManifest`: identity, schema version, locale, page/style references, timestamps.
- `OutlineTree`: ordered structural nodes and lightweight metadata.
- `ContentDocument`: blocks belonging to a chapter/section-sized editing unit.
- `StyleSheet`: named styles, inheritance, and defaults.
- `AssetRegistry`: images, fonts, and generated resources.
- `PageConfiguration`: physical page, margins, sections, and numbering.
- `RecoveryJournal`: durable operation/revision metadata.

## 3. Identity and revision rules

- Every entity receives an opaque stable ID.
- IDs do not contain titles, positions, database row numbers, or file paths.
- Reordering changes ordering metadata, not identity.
- Every editable aggregate has a monotonic revision used for caches and conflict/recovery checks.
- Timestamps are metadata, not ordering authorities.
- All persisted content includes a schema version.

## 4. Outline model

Required node roles:

- `part`;
- `chapter`;
- `section`;
- `contentUnit` when a generic writing unit is needed;
- `frontMatter`;
- `backMatter`;
- `specialPage`.

A node includes ID, parent ID, ordered position, localized title, optional short label, role, content reference, inclusion status, and numbering/header policy override.

The model allows flexible organization without hard-coding “scene” behavior. UI can offer familiar labels, but arbitrary recursive depth should be limited to a tested, usable maximum.

Rules:

- no cycles;
- project root cannot be moved/deleted;
- delete is transactional and recoverable;
- moving a subtree preserves descendants;
- generated nodes declare their generator rather than storing ambiguous copied content;
- excluded nodes remain editable but are omitted from selected outputs according to policy.

## 5. Content block model

Initial block categories:

- paragraph;
- heading;
- list/list item;
- quotation;
- image with caption;
- table;
- horizontal rule or ornament;
- explicit page/section break;
- footnote definition/reference;
- anchored design object;
- generated placeholder such as table of contents.

Text-containing blocks use logical text plus attributed spans. Never store only rendered glyph positions as canonical content.

### Text representation

A text block contains:

- Unicode string;
- paragraph style reference;
- non-overlapping or normalized inline attribute runs;
- semantic annotations such as footnote references;
- optional language/script hints;
- local paragraph overrides;
- revision.

Offsets require one explicit convention. JavaScript UTF-16 indices are convenient but unsafe as a cross-native/file contract unless documented. Prefer stable positions based on Unicode code points or a purpose-built text position model, with tested conversion at API boundaries. Never split surrogate pairs, grapheme clusters, or combining sequences during user operations.

## 6. Styles

### Style classes

- document defaults;
- paragraph styles;
- character styles;
- list styles;
- object styles;
- page/section styles.

A named style includes ID, localized user-facing name, semantic role, optional parent style, property map, and revision.

### Resolution

Effective formatting is resolved in this order:

1. application-safe fallback;
2. document defaults;
3. inherited named style chain;
4. block style;
5. character style;
6. local overrides.

Cycles in style inheritance are invalid. Unsupported properties remain preserved in storage when practical but produce explicit warnings.

Changing a named style updates content that references it. Local overrides remain. This meets both requirements: reusable consistency and intentionally different headings.

Provide operations to:

- apply style;
- clear local property;
- reset all local formatting to style;
- create style from selection;
- copy/paste selected formatting;
- optionally promote overrides into a new style.

## 7. Page and section configuration

Store physical dimensions in a canonical high-precision unit independent of device pixels. Options include integer micrometres or PDF points with carefully controlled rounding; the ADR must choose one.

A page configuration includes:

- trim width/height;
- orientation;
- inside/outside/top/bottom margins;
- gutter/binding allowance;
- bleed;
- mirrored-page behavior;
- default header/footer frames;
- columns and gap;
- background;
- page-number policy.

A section can override allowed settings. Changes are explicit section boundaries, not hidden formatting side effects.

## 8. Headers, footers, and numbering

Header/footer content is represented as templates with fields such as book title, chapter title, section title, author, and page number. Templates may vary for first, odd/right, even/left, and blank pages.

Numbering supports:

- Arabic/Latin digits;
- Arabic-Indic or Urdu-preferred digits if approved;
- start/restart/continue;
- hidden display while retaining logical count;
- front-matter and main-matter sequences.

## 9. Assets

An asset record includes stable ID, type, original name, internal path, media type, size, checksum, import timestamp, license/source note when supplied, dimensions/metadata, and derivative references.

Custom font assets additionally store parsed family/style names, supported scripts, embedding restrictions where detectable, validation state, and immutable checksum.

Never rely on an external content URI as the only copy after import. Copy safely into project/app-controlled storage, verify, and only then commit the reference.

## 10. Operations and undo/redo

User changes are expressed as typed commands against domain state. Commands should be invertible or store the minimum prior state required for undo.

Undo grouping examples:

- normal typing coalesces within a bounded interval and context;
- paste is one operation;
- applying formatting to a selection is one operation;
- moving an outline subtree is one operation;
- an autosave boundary does not necessarily end undo history;
- generated pagination is derived and never enters user undo history.

Persist canonical state safely before considering persistent undo. The exact cross-session history policy remains an open decision.

## 11. Derived data

The following are derived and recreatable:

- page scenes;
- thumbnails;
- page count;
- table-of-contents page numbers;
- search indexes;
- image thumbnails;
- layout warnings.

Derived cache entries must include dependency revisions and renderer version. Deleting derived data must never delete source content.

## 12. Validation invariants

At every persistence boundary:

- IDs are unique in scope;
- references exist or are represented as recoverable missing references;
- style graph is acyclic;
- outline graph is rooted and acyclic;
- runs are ordered and within text bounds;
- dimensions and opacity are finite and in allowed ranges;
- asset paths cannot escape the project storage root;
- schema version is supported;
- unknown enum values do not crash the project loader.

Invalid imported/project data produces a typed report and never partially overwrites an existing project.

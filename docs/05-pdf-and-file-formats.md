# PDF, import, export, and project packages

## 1. Separate formats by purpose

The app has three distinct output concepts:

1. **Canonical project:** editable local database/assets managed by the app.
2. **Project package:** portable, lossless archive for backup and transfer.
3. **PDF:** final print/share representation, not the canonical editable source.

Calling a PDF “editable” is ambiguous. The required PDF should contain vector text that can be selected, searched, and scaled, but arbitrary third-party PDF editing cannot preserve the app's styles, hierarchy, anchors, or pagination intent.

## 2. PDF requirements

Default PDF export must provide:

- correct physical page dimensions;
- right-to-left book page order as represented by the project;
- vector text or embedded glyph output, never a screenshot of each page;
- searchable/selectable logical Unicode text to the maximum supported by the chosen engine;
- embedded font subsets/full fonts according to license and technical requirements;
- correct shaping and diacritic placement;
- print-resolution images without unnecessary recompression;
- vector shapes, borders, gradients, and decorations where supported consistently;
- no app watermark or branding;
- document metadata controlled by the user/project;
- predictable output across repeated exports;
- bookmarks/internal links when table-of-contents support is implemented.

The engine must expose limitations. It must not silently rasterize a page to make difficult text “look right” unless an explicitly labeled emergency mode is approved; that mode would not satisfy the primary professional export requirement.

## 3. Export scopes

Users can export:

- entire book;
- selected parts/chapters/sections;
- contiguous page range based on current final pagination;
- current page;
- selected special page/poster-like composition.

The export screen summarizes scope, page size, page count, output mode, estimated size when practical, and warnings. Partial exports need an explicit policy for page numbering, headers, cross-references, and table-of-contents links; default is to preserve original book numbering unless the user chooses a standalone-document option.

## 4. Background and streaming behavior

PDF generation must:

- operate outside the interactive rendering path;
- stream pages/resources to bounded memory where the selected engine allows;
- show phases and progress;
- support safe cancellation;
- write to a temporary file first;
- validate and atomically publish/rename the final file;
- preserve any previous successful export if a new export fails;
- clean abandoned temporary files on a later safe startup;
- handle full storage, revoked destination access, and process interruption.

## 5. Font embedding and text extraction

For each used font, export validation records:

- font identity/checksum;
- embedding permission/status;
- glyph coverage;
- subset/full embedding choice;
- extraction mapping strategy;
- any substitution.

A visually correct PDF with broken text extraction does not fully meet requirements. Tests must extract representative text using an independent parser and compare logical content with documented exceptions.

## 6. Images and color

Images retain originals in the project. Export creates fit-for-purpose encoded resources based on physical size and target quality. Never repeatedly recompress the canonical image.

The app calculates effective DPI and warns below approved press thresholds. Grayscale/color output and compression presets must state expected use.

CMYK, ICC profiles, PDF/X, spot colors, and printer marks are not claimed until printing-press research and engine validation are complete. If unsupported in MVP, document standard RGB PDF behavior honestly.

## 7. Project package

Use a versioned archive with a dedicated extension after an ADR. Conceptual contents:

```text
manifest.json
content/...
styles/...
assets/images/...
assets/fonts/...       only when redistribution/embedding permits
checksums.json
preview/thumbnail...   optional and recreatable
```

Requirements:

- documented schema/package version;
- checksums for critical entries;
- canonical relative paths without traversal;
- bounded file count and decompressed size validation;
- no executable content;
- manifest written in a portable encoding;
- fonts included only when license permits;
- restore to a new project ID by default;
- never overwrite an existing project without explicit confirmation and recovery;
- validate the complete package before committing restored content;
- preserve the source archive after failed restore.

## 8. Plain-text import

Plain-text import is the first supported content import:

- detect or ask for encoding if UTF-8 is not valid;
- preserve Unicode characters and line breaks;
- preview a sample before import;
- allow import into a new chapter or new project;
- map blank lines/paragraphs using documented rules;
- apply a selected base paragraph style;
- report replacement characters or decode uncertainty;
- perform the import as one undoable/transactional operation.

Optional heuristics for headings must be previewed and disabled by default.

## 9. Existing PDF import

PDF import is explicitly constrained:

- Unicode text PDFs may allow extraction into unformatted or lightly structured content.
- Scanned PDFs require OCR and are not supported merely by “PDF import.”
- Font-encoded PDFs may extract incorrect characters even when they look correct.
- Preserving the page as an image/background is different from editable text import.
- Arbitrary layout reconstruction is not an MVP promise.

A future prototype must classify files and present supported choices. Never alter the source PDF.

## 10. Other editable exports

DOCX, HTML, EPUB, and IDML-like outputs require separate fidelity mappings. Until specified, the project package is the only lossless editable export. Any future format must document unsupported properties and round-trip expectations.

## 11. Android file integration

Use Android's supported document APIs so users can choose destinations without broad storage permission. Retain URI permissions only when needed and explain failures. Share and print actions use finalized files, not private temporary paths that may disappear mid-operation.

File names are sanitized without removing Urdu/Arabic unnecessarily. Provide a safe fallback and handle duplicate destination names explicitly.

## 12. Validation matrix

Validate exported PDFs in:

- Android's common viewers;
- at least one desktop PDF viewer;
- an independent PDF parser/preflight tool;
- representative printing-press software/workflows;
- physical print samples.

Validate packages across clean installs, app upgrades, interrupted export/restore, missing fonts, corrupt entries, path traversal attempts, duplicate IDs, future versions, and insufficient storage.

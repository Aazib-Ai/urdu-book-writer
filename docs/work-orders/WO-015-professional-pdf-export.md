# WO-015: Implement professional PDF export

- Status: Blocked pending layout features and press specification
- Phase: 7
- Dependencies: WO-000, WO-011, WO-012, WO-013, WO-014, OD-007

## Objective

Generate reliable, high-quality printable PDFs from canonical page scenes with embedded fonts, searchable vector text, bounded memory, validation, partial export, and Android save/share/print integration.

## Required reading

- `AGENTS.md`
- `docs/03-urdu-arabic-typography.md`
- `docs/04-pagination-and-print.md`
- `docs/05-pdf-and-file-formats.md`
- `docs/07-testing-strategy.md`
- accepted PDF/press ADRs

## Scope

- Typed PDF engine facade and selected implementation.
- Full book, outline selection, page range, current page, and special-page scope.
- Explicit partial-export numbering/header/cross-reference policy.
- Preflight: page size, missing font/glyph, embedding, overflow, DPI, boundaries, and chosen output profile.
- Serialize page-scene text and vector primitives without reflow.
- Embed approved fonts and preserve extraction mappings as specified.
- Stream/background generation with progress and cancellation.
- Temporary output, structural validation, atomic final publication.
- Android Storage Access Framework destination plus share and print intents.
- Safe Urdu/Arabic file names and duplicate handling.

## Tests

- Independent PDF parser checks page boxes/count/order, fonts, text objects, images, metadata, and absence of watermark.
- Extracted Unicode comparison for typography fixtures.
- Preview/PDF coordinate and line/page comparison.
- Full/partial scope and numbering policies.
- Storage full, revoked URI, cancellation, process interruption, and previous-output preservation.
- 10/200/1,000-page performance and peak-memory benchmarks.
- Open in approved Android/desktop readers.
- Physical print and representative Pakistani press acceptance report.

## Acceptance criteria

- Body text is not exported as page-sized raster screenshots.
- Required fonts are embedded or export is blocked with a clear remedy.
- Export never claims success until the finalized file is validated and accessible.
- A failed export does not corrupt project data or a previous successful file.
- Output satisfies the accepted press specification; unsupported CMYK/PDF/X behavior is stated honestly.
- No branding/watermark is added.

## Out of scope

Arbitrary third-party PDF editing, OCR, unsupported certification claims, and cloud upload.

# WO-014: Implement images and special-page design

- Status: Blocked pending WO-010, WO-011, and WO-012
- Phase: 6
- Dependencies: WO-010, WO-011, WO-012

## Objective

Add book-appropriate images, captions, simple vector decorations, and bounded special-page design without turning normal body editing into an unstable freeform canvas.

## Required reading

- `AGENTS.md`
- `docs/01-user-experience.md`
- `docs/02-document-model.md`
- `docs/04-pagination-and-print.md`
- `docs/05-pdf-and-file-formats.md`

## Scope

### Normal flow

- Import image safely into project assets.
- Insert block/inline/approved anchored image.
- Resize with aspect lock, crop/fit, caption, alignment, and supported text wrap.
- Generate bounded thumbnails without changing originals.
- Calculate effective print DPI and warnings.
- Add simple tables only if pagination behavior is fully specified; otherwise split into a later work order.

### Special pages

- Page-bounded mode for title/divider/optional front-cover pages.
- Text frames, images, supported vector shapes, borders/backgrounds, layers, locking, snapping, and alignment guides.
- Exact property sheet and safe/trim/bleed overlays.
- Zoom/pan separated from object movement.
- Reuse canonical scene primitives and typography pipeline.

## Tests

- Valid/invalid/oversized/corrupt image imports and interrupted staging.
- Resize/crop/rotation math and effective DPI.
- Pagination around images and deterministic oversized behavior.
- Missing asset preservation and warnings.
- Layer ordering, lock, selection, snapping, bounds, and undo/redo.
- Preview/PDF primitive parity contract.
- Low-memory thumbnail/cache behavior.
- Accessibility alternatives for drag/pinch and labeled object list.

## Acceptance criteria

- Canonical originals are not repeatedly recompressed.
- Body paragraphs remain flow content; absolute placement is explicit.
- Objects outside print-safe boundaries are clearly identified.
- Advanced controls do not clutter the normal writing interface.
- Large images cannot cause unbounded memory decode.

## Out of scope

Photo editor, background removal unless separately approved, arbitrary illustration tools, animation, and complete wraparound spine cover.

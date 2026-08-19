# Pagination, page design, and print specification

## 1. Core rule

Book body content is flow-based. Users structure and format content; the layout engine determines lines and pages. Absolute positioning is limited to explicit design objects and special pages. This separation makes long books editable without manually repairing every later page.

## 2. Physical coordinate system

Layout uses physical units independent of screen density. Conversion to preview pixels happens only at the display boundary. Conversion to PDF coordinates uses documented rounding.

A `PageSpec` includes:

- trim dimensions;
- portrait/landscape orientation;
- top, bottom, inside, and outside margins;
- binding gutter;
- optional bleed;
- mirrored pages;
- header/footer frames and distances;
- body columns and gaps;
- background/marks policies.

Presets must be validated with Pakistani presses. The normal UI shows a small curated set with illustrations and use descriptions. Custom sizes may live under advanced settings after validation.

## 3. RTL book geometry

The book begins and progresses according to Urdu/Arabic right-to-left conventions. Facing-spread preview must clearly identify right and left pages and account for binding sides. Inside/outside margins mirror by page side.

Do not infer physical side solely from displayed page number because front matter, hidden numbers, and blank pages may alter numbering. Maintain logical page index, physical side, and displayed label separately.

## 4. Layout inputs

Pagination consumes an immutable snapshot containing:

- ordered included outline/content nodes;
- resolved styles;
- immutable font identities;
- shaped/measured content;
- page/section configuration;
- header/footer templates;
- numbering rules;
- asset dimensions;
- renderer version.

No React component dimensions or current device pixels may influence print pagination.

## 5. Layout pipeline

1. Validate all required assets and fonts.
2. Resolve style inheritance and local overrides.
3. Segment text into script/direction/font runs.
4. Shape runs and build legal line-break opportunities.
5. Lay out lines within content frames.
6. lay out blocks with spacing, borders, lists, and anchors.
7. Reserve/resolve footnote areas.
8. choose page breaks using flow constraints.
9. place headers, footers, numbers, and backgrounds.
10. emit immutable page scenes and source mappings.
11. run overflow/collision validation.

Errors are categorized as blocking (missing glyph/font, impossible dimensions) or warning (low-resolution image, very tight line spacing).

## 6. Break rules

Support:

- explicit page break before/after;
- keep paragraph together when it fits a page;
- keep heading with next content;
- configurable widow/orphan minimum lines;
- avoid break inside selected blocks;
- section starts on next page, next right page, or continued page;
- intentional blank-page insertion;
- oversized-item handling with an explicit warning and deterministic fallback.

Default policy should prevent lone headings and single first/last lines without requiring user action.

## 7. Footnotes

Provisional MVP behavior is page-bottom footnotes:

- references map to stable definitions;
- numbering can restart or continue according to section policy;
- footnote area is separated by a configurable rule/gap;
- body and footnotes are solved together;
- a footnote may continue to the next page if it cannot fit under approved rules;
- circular repagination must terminate using a deterministic algorithm;
- missing references and unreachable definitions are blocking validation errors.

Complex nested footnotes are not supported unless explicitly approved.

## 8. Headers, footers, and page numbers

Templates support document fields and first/right/left/blank variants. Avoid headers/footers on pages where the chosen preset suppresses them. Long chapter titles must truncate, wrap within an allowed frame, or use a short title; they may not overlap body content.

Page numbering separates logical sequence from display format and visibility. A generated table of contents uses final display labels and stable source destinations.

## 9. Images and design objects

Flow images support inline, block, and anchored placements. Text wrap modes require explicit fixtures. Default behavior should use a block image constrained to the content frame.

Every object includes:

- intrinsic and displayed dimensions;
- aspect-ratio lock;
- anchor/source relationship;
- crop and fit mode;
- rotation if supported;
- opacity;
- accessibility description in the editor;
- print-quality assessment.

Objects outside trim/bleed or overlapping protected areas produce warnings. Low-resolution images use effective DPI based on printed dimensions.

## 10. Special page design

Special pages can use an object scene with text frames, images, vector shapes, backgrounds, guides, and layers. It shares physical units and render primitives with normal pages.

Constraints:

- text frames still use correct Unicode shaping;
- object stacking is explicit;
- locked objects cannot be moved through normal gestures;
- safe/trim/bleed overlays are available;
- unsupported PDF effects are not offered;
- the page remains part of the book's numbering and spread model.

## 11. Incremental pagination

A content change invalidates the changed block and downstream pages until layout stabilizes. A global style/font/page change may invalidate the full document. The engine should:

- paginate active/nearby content first for preview;
- retain last valid page scenes marked stale;
- support cancellation by revision;
- discard results produced for obsolete revisions;
- cache immutable shaped runs and unchanged page prefixes;
- never block typing on full-book repagination.

## 12. Determinism

Given identical canonical project data, font checksums, page settings, and renderer version, the engine must produce identical line and page decisions. Device density, preview zoom, UI language, and current time cannot alter results.

If platform text APIs are not deterministic across supported Android versions, record renderer platform/version in the project/export report and establish compatibility behavior through ADR.

## 13. Preview fidelity

Preview and PDF consume the same page-scene coordinates. Differences are limited to anti-aliasing, display scale, and optional preview guides. Provide a source mapping from scene elements to content IDs/ranges for “go to text,” warnings, and test diagnostics.

## 14. Print validation report

Before export, report:

- page count and physical size;
- selected range;
- fonts used and embedding status;
- missing glyphs/fonts;
- images below required effective DPI;
- objects beyond allowed boundaries;
- unresolved overflow/collision;
- active color/output profile when implemented.

Blocking errors prevent misleading final export. Warnings require explicit review but should not always prevent export.

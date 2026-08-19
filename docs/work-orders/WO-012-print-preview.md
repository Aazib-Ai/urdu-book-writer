# WO-012: Implement paginated print preview

- Status: Blocked pending WO-002 and WO-011
- Phase: 5
- Dependencies: WO-002, WO-011

## Objective

Render canonical page scenes accurately and efficiently on Android, with clear freshness state, RTL navigation, zoom modes, print guides, and source-to-editor navigation.

## Required reading

- `AGENTS.md`
- `docs/01-user-experience.md`
- `docs/04-pagination-and-print.md`
- `docs/06-technical-architecture.md`

## Scope

- Single-page full-page and page-width modes.
- RTL previous/next behavior and page indicator.
- Facing-page spread for suitable widths/landscape.
- Virtualized thumbnails or page navigator.
- Bounded rendering/cache for nearby pages.
- Zoom/pan that does not move document objects.
- Optional margin, trim, bleed, gutter, and safe-area guides.
- Current/updating/stale/blocked/partial status.
- Tap warning/source element and navigate to stable editor location where mapping permits.
- Restore preview page and zoom per project.

## Tests

- Page-scene primitive rendering and scale conversion.
- RTL navigation order and right/left spread placement.
- No print layout changes caused by zoom/device density.
- Stale result handling during rapid revisions.
- Virtualization and bounded cache with large fixtures.
- Error/warning navigation.
- Component accessibility, controls at large scaling, non-gesture alternatives.
- Screenshot comparisons for approved fixtures on representative densities.

## Acceptance criteria

- Preview uses page-scene data rather than independently reflowing text.
- Stale/partial preview is never presented as current.
- A 1,000-page fixture does not create 1,000 mounted page views.
- Preview remains navigable during background pagination.
- Printed geometry overlays correspond to canonical physical positions.

## Out of scope

Editing directly on normal preview pages, PDF serialization, and unvalidated color proofing.

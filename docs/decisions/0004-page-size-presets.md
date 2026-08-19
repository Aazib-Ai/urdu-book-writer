# ADR-0004: Page Size Presets

- Status: Accepted
- Date: 2026-08-19
- Owners: Architecture Team
- Related work orders: OD-006

## Context

To produce press-ready PDFs, the application needs to support standard page sizes used by Pakistani printing presses for religious books, rather than relying solely on arbitrary user-defined dimensions or western defaults.

## Decision drivers

- Compatibility with Pakistani printing presses
- Ease of use for non-technical authors
- Correct margins and bleed for physical binding

## Considered options

### Option A: Arbitrary user-defined sizes only

Highly flexible, but likely to result in incorrectly sized PDFs that are rejected by printing presses or require manual adjustment.

### Option B: Standard western defaults (A4, Letter)

Does not match the reality of book publishing in the target market, especially for Fiqh, Quran, and pocket books.

### Option C: Validated Pakistani press presets

Provide specific, named presets that match the physical paper sizes and binding requirements of the target market.

## Decision

We will implement **Pakistani press-validated presets**:

1. **Demy 8vo**: 5.5 x 8.5 in (140 x 216 mm) — Standard Urdu/Fiqh books
2. **Crown 4to**: 7.25 x 9.75 in (184 x 248 mm) — Quran/Madrasa textbooks
3. **Royal 8vo**: 7.0 x 10.0 in (178 x 254 mm) — Hadith/Tafseer multi-volume
4. **Crown 8vo**: 4.75 x 7.25 in (120 x 184 mm) — Pocket Duas/Risail
5. **A4**: 210 x 297 mm — Modern/POD/Reports
6. **A5**: 148 x 210 mm — Modern compact

**Layout Defaults:**
- **Margins** (Demy 8vo): inner 22mm, outer 16mm, top 16mm, bottom 19mm
- **Bleed**: 3mm
- **Safe zone**: 5mm from trim
- **Farma Alignment Helper**: Warn if the final page count is not a multiple of 16 (standard signature size).

## Consequences

- Users are guided toward successful physical printing.
- The layout engine must support accurate physical unit conversions (mm/inches to points).
- We must implement visual guides for bleed and safe zones in the preview.

## Verification

- Generate PDFs using these presets and verify dimensions in a PDF preflight tool.
- Obtain physical print samples from a Pakistani press to confirm compatibility.
- Ensure the Farma alignment warning triggers correctly.

## Rollback or migration plan

Presets can be updated or added in future releases without affecting existing projects, provided projects store their selected physical dimensions rather than just a preset ID.

# ADR-0005: Press PDF Specification

- Status: Accepted
- Date: 2026-08-19
- Owners: Architecture Team
- Related work orders: OD-007

## Context

The primary output of the application is a PDF file intended for professional printing. The PDF must meet stringent requirements for font embedding, color spaces, and resolution. Relying on standard web-to-PDF or basic OS PDF generation often fails these requirements (e.g., missing embedded fonts, rasterized text, incorrect color spaces).

## Decision drivers

- Acceptance by printing presses
- High-quality text and image rendering
- Text searchability and selectability
- Absolute prohibition of text rasterization

## Considered options

### Option A: Standard Android PDFDocument API

Easy to use, but lacks fine-grained control over font embedding, subsetting, color spaces, and bleed boxes. Often results in rasterized complex text.

### Option B: Headless WebView PDF export

Relies on browser layout, which struggles with precise Nastaliq typography, CMYK, and proper font subsetting.

### Option C: Custom native module generating PDF content streams

Provides complete control over the PDF specification, allowing explicit glyph positioning, font subsetting, and color space definition.

## Decision

We will implement a **Custom PDF specification** (likely via a custom native module):

- **Version**: PDF 1.4-1.6 with optional PDF/X-1a compliance mode.
- **Color**: CMYK output for press (K-only for text), RGB option for digital sharing.
- **Fonts**: All fonts embedded as subsetted CIDFont with ToUnicode CMap.
- **Geometry**: TrimBox and BleedBox properly defined.
- **Images**: 300 DPI minimum for images, 600-1200 DPI for line art.
- **Text Rendering**: Pre-positioned glyphs in content stream (no reliance on RIP reshaping).
- **Restrictions**: No rasterization of text, ever. Zero watermarks or third-party branding.

## Consequences

- Requires significant engineering effort to build or adapt a PDF generation library that meets these specs on Android.
- Guarantees professional, press-ready output.
- PDF generation will be slower and require background processing/streaming.

## Verification

- Export a PDF and verify font embedding, subsetting, and ToUnicode mappings using a preflight tool.
- Verify K-only black text in CMYK mode.
- Ensure text is selectable and searchable in standard PDF viewers.
- Confirm TrimBox and BleedBox are present and correct.

## Rollback or migration plan

If full PDF/X-1a compliance is too difficult for MVP, we will fallback to standard PDF 1.4 with strict RGB/vector requirements, ensuring fonts are still fully embedded and subsetted.

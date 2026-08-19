# ADR-0008: PDF/Rendering Engine

- Status: Accepted
- Date: 2026-08-19
- Owners: Architecture Team
- Related work orders: OD-010

## Context

The application needs to render text accurately for both a live preview on the screen and the final PDF export. Relying on different shaping or layout engines for screen and PDF almost guarantees discrepancies, which is unacceptable for professional publishing.

## Decision drivers

- 100% fidelity between preview and PDF layout
- Complex text shaping (Nastaliq, Arabic diacritics)
- Performance of layout calculation
- No text rasterization in PDF

## Considered options

### Option A: Standard React Native rendering + separate PDF library

Likely results in different line breaks and shaping between preview and export.

### Option B: WebView rendering for both

WebView text layout is a black box and highly inconsistent across devices. PDF export from WebView often rasterizes or fails font subsetting.

### Option C: Single canonical layout engine

Calculate all text shaping and pagination in a single engine, then project that identical scene to both Skia (screen) and PDF.

## Decision

We will implement a **Single canonical PageScene pipeline**.

- **Pipeline**: Domain model → styled snapshot → shaped text runs → layout engine → immutable PageScene.
- **Consumers**: The immutable PageScene is consumed by both: (a) React Native Canvas/Skia preview renderer, (b) Native PDF serializer.
- **Shaping**: Text shaping via Android's HarfBuzz (accessed through a native module) to ensure precise glyph metrics.
- **PDF Serialization**: Custom Kotlin native module writing PDF content streams directly based on the PageScene.
- **Dependencies**: No third-party PDF library dependency if possible, to maintain full control over the output.

## Consequences

- High upfront engineering cost to build the HarfBuzz bridge and layout engine.
- Guarantees absolute fidelity between what the user sees and what is printed.
- Layout calculation can run in a background thread.

## Verification

- Render a complex Nastaliq/Arabic test document.
- Overlay the generated PDF over the screen preview and verify pixel-perfect glyph positioning and line breaks.
- Extract fonts and text from the PDF to verify they are not rasterized.

## Rollback or migration plan

If the custom Kotlin PDF serializer is too complex, evaluate a low-level C++ PDF library (like libharu or pdfgen) wrapped via JNI, but ensure it meets the strict vector/embedding requirements.

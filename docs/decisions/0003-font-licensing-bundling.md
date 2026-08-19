# ADR-0003: Font Licensing & Bundling

- Status: Accepted
- Date: 2026-08-19
- Owners: Architecture Team
- Related work orders: OD-004

## Context

Correct typography is critical for Urdu and Arabic text. The app needs high-quality fonts for Nastaliq, Naskh, and UI elements. However, we must ensure all bundled fonts have permissive licenses that allow redistribution and embedding in exported PDFs without violating copyright. App size constraints also prevent us from bundling every possible font.

## Decision drivers

- Correctness of Urdu/Arabic typography
- Font licensing (OFL or permissive)
- App size
- PDF embedding requirements

## Considered options

### Option A: Bundle proprietary/unclear fonts (e.g., Jameel Noori Nastaleeq)

Provides familiar typography but carries high legal risk due to unclear licensing chains and redistribution rights.

### Option B: Bundle Awami Nastaliq

Excellent typography, but requires the Graphite rendering engine, which is incompatible with standard Android text stacks and HarfBuzz.

### Option C: Bundle a curated set of OFL fonts and allow imports

Provides a safe, legal baseline while giving users the flexibility to use their preferred fonts if they have them.

## Decision

We will **bundle a curated set of permissive fonts** and allow custom font import with a validation pipeline.

**Bundled Fonts (all SIL OFL or permissive):**
- **Nastaliq**: Gulzar (primary), Noto Nastaliq Urdu, Mehr Nastaliq Web, Nafees Nastaleeq
- **Naskh**: Amiri (+ Amiri Quran), Scheherazade New, Noto Naskh Arabic, Lateef
- **UI**: Vazirmatn (app UI font), Noto Sans Arabic
- **Display**: Aref Ruqaa, Reem Kufi, PakType Khat-e-Suls, Lalezar
- **Quranic**: KFGQPC Uthman Taha Naskh

**Excluded Fonts:**
- DO NOT bundle Awami Nastaliq (requires Graphite engine).
- DO NOT bundle Jameel Noori Nastaleeq (unclear licensing chain).

**Implementation Details:**
- Record checksums, file sizes, and embedding permission flags for each bundled font.

## Consequences

- Users get high-quality text out-of-the-box legally.
- We must implement a robust custom font import pipeline that validates formats and embedding flags.
- We must ensure HarfBuzz correctly shapes the chosen Nastaliq fonts.

## Verification

- Verify all bundled font licenses are OFL or equivalent.
- Verify text shaping and PDF embedding work correctly for all bundled fonts.
- Verify the font import pipeline correctly rejects invalid or restricted fonts.

## Rollback or migration plan

If a bundled font is found to have licensing issues, it must be removed in an update and a fallback applied to existing projects.

# ADR-0002: Baseline Hardware Target

- Status: Accepted
- Date: 2026-08-19
- Owners: Architecture Team
- Related work orders: OD-003

## Context

To ensure the application performs well for the target audience (religious scholars, often using budget devices), we need to establish a baseline hardware and software target. This will inform performance budgets for memory management, large book pagination, and PDF generation.

## Decision drivers

- Performance and memory budgets
- Target audience device demographics
- Android OS capabilities and text shaping APIs

## Considered options

### Option A: High-end latest devices only

Simplifies development and allows loading entire large books in memory. Excludes a significant portion of the target market.

### Option B: Extremely low-end devices (1-2GB RAM, Android 8)

Maximizes reach, but severely limits capability. PDF generation and text shaping on long documents would likely lead to frequent Out-Of-Memory (OOM) crashes.

### Option C: Entry-level modern baseline

Target an entry-level phone with 3GB RAM and Android 10+.

## Decision

Target **entry-level Android phone with 3GB RAM, Android 10+ (API 29+)**.

- **Memory Budget**: 150MB heap for the application.
- **Architecture requirements**: Lazy chapter loading, virtualized lists for outline and editor, incremental pagination.
- **Screen**: 5.5-6.5 inch, 720p minimum.

## Consequences

- We cannot load the entire book into a single React state atom or standard scroll view.
- We must implement lazy loading, virtualized lists, and streaming PDF generation.
- Memory profiling is a strict requirement during development.

## Verification

- Benchmark fixtures with 10, 200, and 1,000 pages.
- Monitor memory usage to ensure it stays within the 150MB heap budget.
- Test on a physical low-end Android device or emulator with restricted resources.

## Rollback or migration plan

If the baseline is too restrictive, we may need to increase the minimum requirement to 4GB RAM, or if it is too high, we may need to implement more aggressive memory management strategies.

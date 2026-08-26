# Urdu Book Writer

An Android-first, offline-first React Native application for writing, designing, previewing, and exporting long Urdu and Arabic books as professional printable PDFs.

## Status

This repository is currently in the product specification and implementation-planning phase. Coding agents must not begin feature implementation until the relevant work order and its dependencies are approved.

## Canonical documentation

Read these files in order:

1. [`AGENTS.md`](AGENTS.md) — mandatory rules for every coding agent.
2. [`docs/00-product-requirements.md`](docs/00-product-requirements.md) — product vision, audience, scope, and success criteria.
3. [`docs/01-user-experience.md`](docs/01-user-experience.md) — interaction model for non-technical users on small screens.
4. [`docs/02-document-model.md`](docs/02-document-model.md) — book, chapter, block, style, page, and asset model.
5. [`docs/03-urdu-arabic-typography.md`](docs/03-urdu-arabic-typography.md) — RTL, shaping, Nastaliq, Arabic, diacritics, and font requirements.
6. [`docs/04-pagination-and-print.md`](docs/04-pagination-and-print.md) — page sizes, layout, automatic pagination, and print rules.
7. [`docs/05-pdf-and-file-formats.md`](docs/05-pdf-and-file-formats.md) — PDF, import, export, backup, and font embedding.
8. [`docs/06-technical-architecture.md`](docs/06-technical-architecture.md) — required React Native architecture and module boundaries.
9. [`docs/07-testing-strategy.md`](docs/07-testing-strategy.md) — mandatory tests and quality gates.
10. [`docs/08-delivery-roadmap.md`](docs/08-delivery-roadmap.md) — implementation sequence and release phases.
11. [`docs/09-open-decisions.md`](docs/09-open-decisions.md) — unresolved product decisions and provisional defaults.
12. [`docs/work-orders/`](docs/work-orders/) — small, independently executable agent tasks.

## Product summary

The app is not a general poster or graphic-design tool. It is a specialized book-production system for Urdu and Arabic religious scholars. Its most important outcomes are:

- comfortable long-form writing on low-end Android phones;
- correct Urdu and Arabic rendering, including diacritics and mixed-script content;
- simple organization of very large books;
- extensive design controls that remain understandable to non-technical users;
- an exact print preview;
- reliable, high-quality, searchable, vector PDF output with embedded fonts;
- no account, no required internet connection, no watermark, and local ownership of projects.

## Required stack

- React Native
- TypeScript with strict mode
- Android as the first supported platform
- Offline local persistence
- Focused Android native modules are allowed when React Native libraries cannot meet typography, pagination, or PDF-quality requirements

The exact versions and dependency choices must be recorded in an architecture decision record before application scaffolding begins.

## Running the App

To automatically start the Android emulator and launch the app in one command:

```bash
pnpm dev
# or
pnpm android

pnpm build:android

```

This single command:
1. Detects your Android SDK (including `E:\Sdk`).
2. Checks if an emulator or device is running; if not, launches the AVD (e.g. `Pixel_6a`) in the background.
3. Waits for Android system boot completion.
4. Starts the Expo Metro bundler and opens the app directly on the emulator.


# WO-002: Build the design system and localization foundation

- Status: Blocked pending WO-001 and OD-001
- Phase: 1
- Dependencies: WO-001

## Objective

Create reusable, accessible UI primitives and localization infrastructure suitable for Urdu RTL operation on small Android screens.

## Required reading

- `AGENTS.md`
- `docs/01-user-experience.md`
- `docs/03-urdu-arabic-typography.md`
- `docs/06-technical-architecture.md`
- resolved OD-001 ADR

## Scope

- Define semantic colors, typography roles, spacing, radii, elevation, motion, and minimum touch targets.
- Implement accessible button, icon-with-label button, text field, numeric/unit field, list row, dialog, bottom sheet, segmented control, tabs, progress, warning, and empty/error state primitives.
- Set up externalized strings, pluralization, interpolation, locale selection, and RTL direction.
- Provide Urdu translations for all foundation/demo strings and English if approved.
- Deliberately isolate UI direction from document paragraph direction.
- Add bidi-safe rendering helpers for file names, numbers, dimensions, and mixed labels.
- Demonstrate common and advanced settings through progressive disclosure.

## Tests

- Component interaction and disabled/loading states.
- Accessibility roles, labels, values, and minimum target assertions where feasible.
- RTL and LTR render tests without relying only on large snapshots.
- Long Urdu labels and large font/display scaling.
- Missing translation behavior and interpolation tests.
- Bottom-sheet/dialog focus and selection preservation contracts.

## Acceptance criteria

- No foundation component embeds user-facing strings.
- Core components are usable with TalkBack semantics.
- RTL changes navigation/layout direction without reversing document content.
- Critical controls remain available at approved Android scaling.
- Advanced options are hidden behind a labeled action in the demo.
- Color is not the only status indicator.

## Out of scope

Final branding, editor controls, complete project screens, page preview renderer, and document fonts as UI fonts unless separately approved.

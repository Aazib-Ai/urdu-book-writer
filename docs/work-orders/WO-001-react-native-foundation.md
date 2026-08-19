# WO-001: Create the React Native foundation

- Status: Blocked pending WO-000 ADRs
- Phase: 1
- Dependencies: WO-000

## Objective

Create a reproducible, strict TypeScript React Native Android project with quality gates and empty architectural boundaries. Do not implement product features.

## Required reading

- `AGENTS.md`
- `docs/06-technical-architecture.md`
- `docs/07-testing-strategy.md`
- accepted bootstrap ADR

## Scope

- Pin the accepted Node, package manager, React Native/tooling, Java, Gradle, Kotlin, and Android versions.
- Enable TypeScript strict mode and practical strict lint rules.
- Create the source boundaries described in the architecture document.
- Add a minimal navigation shell and application composition root.
- Add environment/config validation without secrets.
- Add application error boundary and local development logging that never logs manuscript text.
- Configure unit/component tests and an Android smoke test.
- Add scripts for format check, lint, typecheck, tests, Android build, and smoke validation.
- Add CI configuration if the repository host is known; otherwise document the exact CI steps.

## Deliverables

- Launchable Android application with a neutral placeholder screen.
- Reproducible setup instructions in root README or dedicated development guide.
- Version pins and dependency rationale.
- Test utilities and fixture locations.
- Dependency/license inventory with initial app-size measurement.

## Tests

- Composition-root render smoke test.
- Error-boundary behavior test.
- Configuration validation tests.
- Android application launch smoke test.
- Run format, lint, typecheck, unit test, and debug build commands.

## Acceptance criteria

- A clean checkout can install dependencies and build using documented commands.
- TypeScript strict checking is enabled, not bypassed with broad `any` declarations.
- No domain feature is coupled to navigation or native APIs.
- The Android app launches in both LTR and RTL test configurations.
- CI/local commands fail correctly when tests or types are intentionally broken.
- No unnecessary production dependency is added.

## Out of scope

Database schema, editor, project creation, PDF generation, fonts, monetization, and polished visual design.

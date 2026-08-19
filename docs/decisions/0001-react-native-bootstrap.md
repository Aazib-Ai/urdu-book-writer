# ADR-0001: React Native Bootstrap

- Status: Accepted
- Date: 2026-08-19
- Owners: Architecture Team
- Related work orders: OD-002

## Context

The project requires a framework for building an Android application that provides rich text editing, complex typography (Urdu Nastaliq and Arabic), and PDF generation. We need to choose a React Native bootstrap method that balances development speed with the flexibility to implement custom native modules for text shaping and PDF rendering.

## Decision drivers

- Maintenance and development velocity
- Ability to write custom Kotlin native modules
- Dependency management
- Ecosystem support

## Considered options

### Option A: React Native Community CLI

Provides full control over native projects, but requires manual configuration of all tooling, upgrades, and builds. Often leads to fragile build environments and harder upgrades.

### Option B: Expo managed workflow

Provides excellent development experience, but restricts access to custom native modules and prevents deep integration with underlying Android APIs like HarfBuzz text shaping or custom PDF generation.

### Option C: Expo prebuild with custom dev client

Combines Expo's tooling and over-the-air update capabilities with the ability to write custom native modules using Expo Modules API or standard RN native modules.

## Decision

We will use **Expo prebuild with custom dev client**.
- **React Native Version**: 0.76+
- **Expo SDK Version**: 52+
- **TypeScript**: 5.x strict mode
- **Kotlin**: 1.9+
- **Package Manager**: pnpm

## Consequences

- We can leverage Expo's routing, assets, and standard libraries.
- We retain the ability to write custom Kotlin native modules for performance-critical tasks like HarfBuzz text shaping and PDF serialization.
- We must maintain the custom dev client.

## Verification

- Scaffold the project and verify `pnpm install` works.
- Verify a minimal Kotlin native module can be built and accessed from JS.
- Verify the app runs on a target Android emulator/device.

## Rollback or migration plan

If Expo prebuild proves restrictive, the project can be "ejected" into a bare React Native project (Community CLI).

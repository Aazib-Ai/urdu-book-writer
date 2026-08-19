# ADR-0009: UI Languages

- Status: Accepted
- Date: 2026-08-19
- Owners: Product Team
- Related work orders: OD-001

## Context

The target audience consists of Urdu-speaking scholars. However, some users may prefer or require an English interface due to device settings or personal preference.

## Decision drivers

- Usability for the target demographic
- Accessibility
- Consistency with Android OS behavior

## Considered options

### Option A: Urdu Only

Simplifies development, but alienates users who navigate their devices in English or find technical Urdu terminology confusing.

### Option B: English Only

Completely misses the target audience's needs.

### Option C: Switchable Urdu and English

Provides the best user experience, allowing users to choose their preferred interface language regardless of the document they are writing.

## Decision

We will support **Switchable Urdu and English** UI languages.

- **Default**: Matches the Android system locale on first launch.
- **Toggle**: Visible language toggle in the application settings.
- **Directionality**: UI direction (RTL/LTR) follows the selected UI language.
- **Separation**: Document text direction is strictly independent of UI direction.

## Consequences

- All user-facing strings must be externalized for localization from the start.
- The UI must support both RTL and LTR layouts dynamically.
- Document base direction must default to RTL (for Urdu/Arabic) regardless of the UI language.

## Verification

- Change the device locale to English, verify the app launches in English LTR.
- Change the app setting to Urdu, verify the UI switches to RTL and Urdu strings.
- Verify that a document written in Urdu remains RTL even when the UI is in English.

## Rollback or migration plan

If maintaining two languages becomes too burdensome, we could default strictly to Urdu, but keeping the localization framework is essential for future scalability.

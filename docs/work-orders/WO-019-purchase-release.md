# WO-019: Implement purchase and release readiness

- Status: Blocked pending WO-018 and purchase decision
- Phase: 9
- Dependencies: WO-018, OD-015 resolution

## Objective

Prepare a trustworthy Android release using the approved one-time-purchase model without requiring an app account, watermarking content, or risking offline manuscripts.

## Required reading

- `AGENTS.md`
- `docs/00-product-requirements.md`
- `docs/05-pdf-and-file-formats.md`
- `docs/06-technical-architecture.md`
- `docs/07-testing-strategy.md`
- accepted purchase ADR

## Scope

- Implement paid-app or permanent-unlock behavior chosen in ADR.
- Handle purchase, pending, cancel, failure, already-owned, restore/reinstall, refund/revocation, and offline grace behavior.
- Keep project access and user data safe if licensing cannot be checked.
- Do not watermark exported files.
- Add localized onboarding/help, backup reminders, font-license guidance, and print/PDF limitations.
- Finalize Android signing/release configuration through secure external secrets handling.
- Prepare privacy policy, data-safety disclosure, licenses/notices, store listing, and support/recovery instructions.
- Run migration rehearsal and release candidate validation with network disabled and enabled.

## Tests

- Billing test matrix using approved Play testing facilities.
- Offline launch/use after valid purchase and after reinstall/restore per ADR.
- Purchase interruption and process death.
- Existing local project access during billing service outage.
- Clean install, upgrade from every supported release fixture, and backup compatibility.
- Release build E2E create/write/preview/export/backup flow.
- Verify no debug endpoint, secret, test purchase ID, manuscript telemetry, watermark, or broad storage permission ships.

## Acceptance criteria

- One-time purchase behavior matches store policy and user-facing explanation.
- The app itself requires no custom account.
- Temporary network/billing failure cannot delete or corrupt local work.
- Release build passes lint, typecheck, tests, Android build, accessibility/performance gates, and PDF/backup smoke tests.
- Licenses, privacy behavior, supported Android versions, and known print limitations are documented accurately.

## Out of scope

Subscriptions, advertisements, cloud accounts, collaboration, remote manuscript storage, iOS release, and new editor features.

# ADR-0010: Purchase Model

- Status: Accepted
- Date: 2026-08-19
- Owners: Product Team
- Related work orders: OD-015

## Context

The application needs a sustainable monetization strategy that aligns with the target audience's preferences and the app's offline-first philosophy.

## Decision drivers

- User trust and resistance to subscriptions
- Offline usage requirements
- Lack of required user accounts

## Considered options

### Option A: Subscription model

Requires constant license verification, alienates users who prefer owning software, and complicates the offline-first requirement.

### Option B: Free with ads

Detracts from the professional nature of the app and the religious context of the content.

### Option C: One-time Google Play purchase

Simple, aligns with user expectations for professional tools, and respects privacy.

## Decision

We will implement a **One-time Google Play purchase**.

- **Model**: No subscriptions, no required accounts.
- **Features**: No watermarks on exports (paid or free/trial, if applicable).
- **Verification**: Offline grace period for license verification to support users in areas with poor connectivity.
- **Data Safety**: Never lock users out of their local manuscripts, even if license verification fails (e.g., they can still read/export, but perhaps not use premium fonts/presets, subject to specific trial/premium feature gating definitions).

## Consequences

- Revenue is tied to new user acquisition rather than recurring payments.
- We must implement robust Google Play Billing integration with caching for offline support.
- User data remains entirely local and accessible.

## Verification

- Test purchase flow using Google Play billing testing tracks.
- Simulate going offline for an extended period and verify the app remains functional.
- Verify users can access their documents even if a purchase refund is processed.

## Rollback or migration plan

If a one-time purchase proves unsustainable, an optional premium feature unlock (in-app purchase) could be introduced, but the core promise of no subscriptions for basic functionality must remain.

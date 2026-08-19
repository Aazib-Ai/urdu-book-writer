# Architecture decision records

Create one Markdown file per significant decision using a numeric prefix and short name, for example `0001-react-native-bootstrap.md`.

## Template

```markdown
# ADR-NNNN: Decision title

- Status: Proposed | Accepted | Superseded | Rejected
- Date: YYYY-MM-DD
- Owners: names or role
- Related work orders: identifiers

## Context

What product/technical problem requires a decision? Include constraints and evidence.

## Decision drivers

- Correctness
- User and product requirements
- Performance
- Maintenance
- Offline behavior
- Android compatibility
- License/security/app-size implications

## Considered options

### Option A

Description, evidence, advantages, disadvantages, risks.

### Option B

Description, evidence, advantages, disadvantages, risks.

## Decision

State the chosen option precisely.

## Consequences

What becomes easier, harder, required, or prohibited?

## Verification

Prototypes, tests, benchmarks, fixtures, and acceptance thresholds.

## Rollback or migration plan

How can the choice be replaced if validation later fails?
```

## Decisions that always require an ADR

- React Native bootstrap and versions;
- editor technology;
- state-management library;
- local database and migration framework;
- text shaping/measurement architecture;
- PDF engine;
- any custom Android native module;
- canonical project/package format;
- bundled fonts and licenses;
- purchase implementation;
- analytics, network service, or collection of user data.

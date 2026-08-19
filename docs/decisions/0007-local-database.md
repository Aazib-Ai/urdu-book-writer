# ADR-0007: Local Database

- Status: Accepted
- Date: 2026-08-19
- Owners: Architecture Team
- Related work orders: OD-009

## Context

The application requires robust local persistence for projects, outlines, styles, and editing history. The database must be fast, reliable, and capable of handling complex relational data while avoiding the overhead of heavy ORMs.

## Decision drivers

- Transaction support
- Concurrency (read/write)
- Schema versioning and migrations
- Performance on low-end devices

## Considered options

### Option A: Async Storage or JSON files

Too slow for large documents. No relational queries, transaction support, or indexing. Unsafe for concurrent operations.

### Option B: WatermelonDB / Realm

Heavy abstractions. Realm adds significant binary size. WatermelonDB is designed for sync, which we don't need, and adds complexity.

### Option C: expo-sqlite with typed repositories

Direct SQLite access provides maximum performance, ACID compliance, and fine-grained control over queries and transactions.

## Decision

We will use **expo-sqlite (SQLite) with a typed repository pattern**.

- **Mode**: WAL (Write-Ahead Logging) mode for concurrent read/write.
- **Migrations**: Schema versioning with forward-compatible migrations.
- **Transactions**: Aggregate-scoped transactions to guarantee data integrity.
- **Abstraction**: No ORM — raw SQL with typed wrappers.

## Consequences

- Developers must write raw SQL queries.
- We maintain full control over query performance and indexing.
- Migrations must be carefully managed and tested.

## Verification

- Simulate interrupted writes and corrupted files in tests.
- Benchmark inserting and querying a 1,000-node outline on a low-end device.
- Verify WAL mode prevents read blocking during background autosave.

## Rollback or migration plan

If raw SQL becomes unmanageable, a lightweight query builder (like Kysely or Drizzle) could be introduced, as they compile to raw SQL without ORM overhead.

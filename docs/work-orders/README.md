# Work-order index

## How to use these files

Assign exactly one work order to an implementation agent. The agent must read `AGENTS.md`, the work order, and its required reading. Dependencies must be accepted before dependent work begins.

Status values:

- `Blocked`: an open decision or prerequisite is missing.
- `Ready`: sufficiently specified and dependencies complete.
- `In progress`: assigned to one owner.
- `Review`: implementation complete, validation/review pending.
- `Accepted`: acceptance criteria and quality gates passed.

Do not mark a work order accepted merely because code compiles.

## Ordered backlog

| ID | Work order | Initial status | Depends on |
|---|---|---|---|
| WO-000 | Technical risk prototypes | Ready | None |
| WO-001 | React Native foundation | Blocked | WO-000 decisions |
| WO-002 | Design system and localization | Blocked | WO-001, OD-001 |
| WO-003 | Canonical document domain | Blocked | WO-001 |
| WO-004 | Local persistence and autosave | Blocked | WO-003, OD-009 |
| WO-005 | Project library | Blocked | WO-002, WO-004 |
| WO-006 | Outline management | Blocked | WO-004, WO-005 |
| WO-007 | Urdu/Arabic editor core | Blocked | WO-000, WO-003, WO-004, WO-006 |
| WO-008 | Undo and redo | Blocked | WO-007 |
| WO-009 | Font registry and import | Blocked | WO-000, WO-004, OD-004 |
| WO-010 | Styles and formatting | Blocked | WO-007, WO-008, WO-009 |
| WO-011 | Pagination engine | Blocked | WO-000, WO-003, WO-009, WO-010 |
| WO-012 | Print preview | Blocked | WO-002, WO-011 |
| WO-013 | Page furniture and generated matter | Blocked | WO-011, WO-012 |
| WO-014 | Images and special pages | Blocked | WO-010, WO-011, WO-012 |
| WO-015 | Professional PDF export | Blocked | WO-000, WO-011–014, OD-007 |
| WO-016 | Backup, restore, and text import | Blocked | WO-004, WO-009 |
| WO-017 | Search, replace, and statistics | Blocked | WO-007, WO-008 |
| WO-018 | Accessibility and performance hardening | Blocked | WO-005–017 |
| WO-019 | Purchase and release readiness | Blocked | WO-018, OD-015 |

## Parallelism guidance

After WO-001:

- WO-002 and WO-003 may proceed in parallel with disjoint files.
- After WO-004, parts of WO-005 and font research may proceed in parallel.
- Pagination implementation must not begin before typography/editor prototypes establish measurement feasibility.
- Backup/restore may proceed alongside pagination after the persistence format is stable.
- Purchase work remains late to avoid distracting from manuscript and PDF correctness.

## Work-order completion record

When a work order is accepted, update its status and append:

- completion date;
- implementation owner;
- review owner;
- merge/commit reference;
- exact successful validation commands;
- benchmark or artifact paths;
- accepted limitations and linked follow-ups.

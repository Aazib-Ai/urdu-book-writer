# WO-008: Implement undo and redo

- Status: Blocked pending WO-007
- Phase: 3
- Dependencies: WO-007

## Objective

Provide predictable, bounded undo/redo for content and structure changes without coupling history to React component state or autosave timing.

## Required reading

- `AGENTS.md`
- `docs/01-user-experience.md`
- `docs/02-document-model.md`
- `docs/06-technical-architecture.md`
- OD-016 in `docs/09-open-decisions.md`

## Scope

- Typed command history with forward and inverse operations.
- Group normal typing by context/time/composition boundary.
- Treat paste, formatting action, block split/merge, outline move, and deletion as intentional units.
- Clear redo after a new divergent edit.
- Bound memory by command count/size with documented policy.
- Ensure autosave serializes current canonical state but does not unexpectedly clear history.
- Expose accessible undo/redo controls and disabled states.
- Decide/document behavior when switching content units and reopening the app.

## Tests

- Forward/undo/redo state equivalence for every supported command.
- Typing grouping, IME composition, paste, split, merge, outline move, and delete.
- Redo invalidation after divergence.
- Memory-bound eviction without invalid state.
- Undo/redo across autosave completion/failure.
- Rapid repeated actions and navigation boundaries.
- Unicode cluster safety when undoing inserts/deletes.
- Component accessibility and disabled-state behavior.

## Acceptance criteria

- Undo never creates invalid domain state.
- User-visible action grouping is understandable and documented.
- Autosave and undo history cannot race into stale persisted content.
- Eviction removes oldest recoverable history without removing current content.
- The exact cross-session policy is documented and reflected in UI/help.

## Out of scope

Collaborative operational transforms, cloud history, arbitrary version-control UI, and pagination cache history.

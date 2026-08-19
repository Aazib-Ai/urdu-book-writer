# ADR-0006: Editor Foundation

- Status: Accepted
- Date: 2026-08-19
- Owners: Architecture Team
- Related work orders: OD-008

## Context

The core writing experience requires a robust editor capable of handling Urdu Nastaliq and Arabic text, complex IME composition, bidi selection, and synchronization with a canonical document model for pagination.

## Decision drivers

- Performance on long chapters
- RTL text selection and caret accuracy
- Nastaliq and Arabic mark rendering
- IME (Input Method Editor) compatibility on Android
- Clean serialization to the canonical block model

## Considered options

### Option A: WebView-based editor (e.g., ProseMirror, Quill)

High bridge overhead. Requires mapping web selection to native. Struggles with memory on long documents on low-end devices. Web rendering of Nastaliq can differ significantly from native PDF shaping.

### Option B: Full native custom editor

Extremely high maintenance burden. Complex to implement custom text layout and selection from scratch. Limits future cross-platform potential.

### Option C: Custom domain-model-driven editor with React Native TextInput

Use `TextInput` strictly as an IME bridge and rendering surface for the current block/paragraph. The domain layer manages the actual canonical state.

## Decision

We will build a **Custom domain-model-driven editor with React Native TextInput as IME bridge**.

- **Architecture**: IME events → domain command layer → canonical model → render.
- **Selection**: Selection and caret are managed in the domain layer and projected to the UI.
- **Data Model**: All text is stored as logical Unicode, never visual-order.
- **Exclusions**: NOT a WebView-based editor. NOT a full native editor.

## Consequences

- We maintain full control over the canonical document model.
- We must handle complex bidi text selection and cursor movement manually in the domain logic.
- We minimize React Native bridge traffic by only synchronizing necessary state.

## Verification

- Prototype an editor handling a 20-page chapter.
- Verify RTL selection and caret placement in mixed script (Urdu + Arabic + English numbers).
- Verify Android IME composition (e.g., swiping, word suggestions) functions correctly without corrupting the domain model.

## Rollback or migration plan

If the custom RN approach fails to handle IME complexity, we may need to investigate a minimal native Android text editor module, though this is a last resort.

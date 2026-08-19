# Small-screen user experience specification

## 1. UX objective

A scholar should be able to create and format a complete book without understanding desktop publishing terminology. The interface should feel calm during writing and reveal precision tools only when requested.

## 2. Experience principles

1. **Writing first:** opening a project returns to the last editing location with the keyboard-ready editor.
2. **One primary task per screen:** do not compress a desktop ribbon onto a phone.
3. **Progressive disclosure:** common choices are visible; advanced layout and decoration live in labeled sheets.
4. **Safe defaults:** presets should create printable results without manual measurement.
5. **Visible consequences:** controls show previews and use familiar units alongside plain descriptions.
6. **Reversible actions:** formatting, structure changes, and content edits participate in undo where practical.
7. **Text labels over mystery icons:** icons may support labels but not replace them for important actions.
8. **RTL-native behavior:** navigation order, gestures, alignment defaults, and facing pages respect Urdu/Arabic expectations.
9. **Preserve context:** sheets should not unexpectedly move the caret, close the keyboard, or lose selection.
10. **Graceful low-end behavior:** preview quality or refresh timing may adapt, but content safety cannot.

## 3. Information architecture

### Project library

Shows local books with title, author, modified time, page/word estimate when available, and a clear local/offline indicator. Primary actions: create, open, search. Secondary actions: rename, duplicate, backup, restore, and delete.

Deletion requires confirmation that names the project and explains recovery availability. Do not place delete beside open as an equally prominent action.

### Project workspace

The workspace contains three primary destinations:

- **Write:** continuous chapter/section editor.
- **Outline:** hierarchical book navigation and organization.
- **Preview:** paginated print representation.

Avoid more than three always-visible primary destinations on a phone. Project settings, styles, assets, search, and export are reached through clearly named secondary actions.

### Context restoration

Persist per project:

- active outline node;
- caret/selection anchor in a stable content location;
- editor scroll position;
- outline expansion state;
- preview page and zoom;
- last workspace destination;
- active non-destructive tool sheet if restoration is safe.

If exact restoration is impossible after edits, restore the closest surviving block and tell the user only when necessary.

## 4. First-run and guided project setup

First launch should explain in Urdu (and English if approved):

- work is stored on the device;
- no account or internet is required;
- backups remain the user's responsibility;
- preview represents printed pages;
- custom fonts must be legally usable.

Project creation uses a short wizard with visual cards:

1. project identity;
2. page preset illustrated with dimensions and typical use;
3. binding/margin preset;
4. style/theme preview;
5. confirmation.

Provide “recommended” defaults. Advanced dimensions must not interrupt the normal path.

## 5. Writing screen

### Phone portrait layout

- Top app bar: back to projects, abbreviated project/chapter identity, save state.
- Main area: editor for one loaded structural unit.
- Bottom contextual bar above or near keyboard: undo, redo, paragraph/style entry point, and a “more formatting” action.
- Optional status strip: word count and current location; it must not consume excessive space.

Do not show paper edges around every paragraph while typing. The writing view prioritizes readable text and keyboard space.

### Selection behavior

- With no selection, formatting changes the typing attributes or current paragraph as appropriate.
- With selected text, character formatting applies only to selection.
- Paragraph controls apply to every intersecting paragraph and clearly indicate mixed values.
- Opening a format sheet preserves selection.
- Copy/paste formatting is a named action with visible active state and an easy cancel path.

### Formatting sheets

Level 1 contains common controls: style, font, size, emphasis, color, alignment, line spacing.

Level 2 “Advanced” contains exact spacing, indentation, borders, opacity, text decoration, paragraph flow rules, and supported special effects.

Use segmented controls, previews, named presets, and reset-to-style. Numeric inputs must validate ranges and state units.

## 6. Outline experience

- Hierarchy is represented as an indented RTL tree or drill-down list validated with users.
- A persistent add action creates a sibling or child through explicit labeled options.
- Reorder uses a dedicated mode to avoid accidental movement while scrolling.
- Drag-and-drop should have accessible move-up/down alternatives.
- Large outlines render virtually and support title search.
- The current node is visibly marked.
- Each destructive action explains whether content and generated pages are affected.

## 7. Preview experience

Default phone preview shows one fitted page. Optional modes:

- page width;
- full page;
- right-to-left facing spread for landscape/tablets;
- thumbnail navigator.

Overlays for margins, trim, bleed, and safe area are off by default and available through “Print guides.” Tapping content can offer “Go to text” when a stable source mapping exists.

Preview states:

- current;
- updating, with stale preview still viewable and marked;
- blocked by a specific error such as missing font;
- partial, when only nearby pages are calculated.

Never imply that a stale preview is current.

## 8. Advanced page design

Special pages may enter a dedicated design mode. It must:

- remain bounded to a printable page;
- provide snapping, alignment guides, layer selection, lock/unlock, and object list;
- use anchored placement by default for content pages;
- reserve arbitrary absolute positioning for covers, title pages, dividers, and explicit advanced objects;
- prevent accidental object movement during scroll/zoom;
- offer exact properties in a bottom sheet;
- indicate objects outside trim/safe boundaries.

Body text should remain flow-based. Free-positioning every paragraph would make long-book edits unstable.

## 9. Long operations

PDF export, backup, restore, font analysis, and full repagination show:

- operation name;
- determinate progress where measurable;
- current phase;
- safe cancel action if supported;
- ability to leave the screen when background execution is reliable;
- completion location/action;
- actionable, non-technical failure text.

Prevent duplicate starts and clarify whether cancellation leaves a valid previous output.

## 10. Accessibility

- Minimum target size: 48 × 48 density-independent pixels for interactive controls.
- Every control has a localized accessibility label and state.
- Color is never the sole state indicator.
- Support Android font and display scaling without clipping critical actions.
- Maintain logical TalkBack order in RTL.
- Provide non-gesture alternatives for drag, pinch, and swipe actions.
- Formatting previews expose textual descriptions.
- Respect reduced-motion preferences where available.

## 11. Usability acceptance scenarios

Representative users should be able to complete these without developer guidance:

1. create an A5-like recommended project and write the first chapter;
2. paste Arabic with diacritics inside Urdu content;
3. add and move a chapter;
4. apply a heading style, override its font, and copy that appearance elsewhere;
5. inspect the exact page in preview;
6. add page numbers and a chapter header;
7. export a selected chapter;
8. back up the complete editable project;
9. recover from an explained missing-font warning.

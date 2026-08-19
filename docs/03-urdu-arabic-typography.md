# Urdu and Arabic typography requirements

## 1. Priority

Text correctness is the highest product priority. A visually attractive interface does not compensate for broken joining, misplaced diacritics, changed Quranic marks, incorrect reading order, or different PDF output.

## 2. Supported content

The first release must preserve and render:

- Urdu in Arabic-derived script;
- Arabic;
- Urdu Nastaliq and Naskh font behavior;
- Arabic Naskh and validated Uthmani/Quranic fonts when supplied;
- combining marks and multiple diacritics;
- Urdu and Arabic punctuation;
- Latin and Arabic-Indic numerals inside RTL text;
- mixed Urdu and Arabic within a paragraph;
- common neutral characters, brackets, quotes, slashes, and file/reference numbers;
- zero-width joiner and non-joiner when intentionally present;
- copied Unicode text without destructive normalization.

English UI/content support may exist for localization or metadata, but English book composition is not a first-release design target.

## 3. Unicode preservation

- Store logical Unicode text, not visual-order text.
- Do not reverse strings to simulate RTL.
- Do not replace text with presentation-form characters as a shaping strategy.
- Do not remove combining marks, ZWJ, or ZWNJ during trimming/sanitization.
- Any Unicode normalization must be explicit, justified, reversible where required, and covered by fixtures.
- Search may offer normalized matching without mutating canonical text.
- Text offsets must respect grapheme and combining boundaries.

## 4. Bidirectional behavior

- Paragraph base direction defaults to RTL for Urdu/Arabic styles.
- Users may explicitly set direction where needed.
- Use a standards-compliant bidi implementation provided by the chosen text stack.
- Direction is a paragraph/content property, separate from application UI direction.
- Numbers, URLs, paths, citations, and paired punctuation require fixture testing.
- Copy and paste must preserve logical order.
- Selection handles, arrow navigation, and deletion must be tested on physical Android keyboards/IMEs, not inferred from static rendering.

## 5. Shaping and measurement

The text stack must support OpenType shaping features required by selected fonts. Font fallback must occur per run without silently changing metrics across preview and PDF.

For every measured run, the rendering pipeline needs:

- exact font identity/checksum;
- font size in physical units;
- variation/features if supported;
- script/language/direction;
- glyph IDs and advances or an equivalent deterministic shaped result;
- ascent, descent, leading, and bounding information;
- mapping between source text ranges and glyph clusters.

If screen and PDF use different shaping engines, a prototype must prove equivalent line breaks for approved fixtures. Otherwise use a shared shaping result or native service.

## 6. Nastaliq-specific requirements

Nastaliq has complex vertical stacking, variable visual extents, and font-specific metrics. The implementation must not assume Latin-like line boxes.

Validate:

- no clipping above/below lines;
- marks remain attached;
- line spacing remains readable at supported sizes;
- selection/caret maps reasonably to logical text;
- glyph overhang does not collide with neighboring lines or frames;
- justification does not break joins;
- PDF output matches approved preview within specified tolerance;
- fallback fonts do not create visibly broken mixed runs.

Line-height controls should offer named presets with safe minimums. Advanced exact values may display an overlap warning rather than silently clipping.

## 7. Arabic and Quranic marks

Fixtures must include stacked tashkil, shadda combinations, maddah, dagger alif, Quranic annotation marks, superscript/subscript marks, and stop signs relevant to selected fonts.

The app must distinguish:

- preserving Unicode text;
- whether a chosen font contains required glyphs;
- whether the renderer positions them correctly.

Missing glyphs are export-blocking when they would alter religious text. Display a clear warning naming the affected font and location. Do not silently substitute questionable symbols.

## 8. Font registry

### Bundled fonts

Each bundled font requires:

- license file and redistribution permission;
- immutable version/checksum;
- family/style metadata;
- supported script/features record;
- sample fixture approval;
- PDF embedding permission;
- app-size impact record.

Ship a curated set, not every discovered font.

### Imported fonts

Accept only explicitly supported formats after validation. Import flow:

1. user selects a file through Android storage access;
2. app copies to temporary private storage;
3. parser validates format, metadata, size, corruption, and supported glyphs;
4. embedding restrictions and duplicate checksum are reported;
5. user sees a rendered Urdu/Arabic sample;
6. app atomically registers the font;
7. project references the immutable font identity, not just family name.

A bad font must not crash preview/export. Missing imported fonts produce fallback only for editing recovery and block final export unless the user explicitly replaces the font.

## 9. Formatting properties

Core character properties:

- family and face;
- size;
- color;
- supported weight/italic variants;
- underline/strike-through;
- character style;
- optional supported OpenType features;
- opacity for decorative use.

Core paragraph properties:

- direction;
- alignment including start/end and justified;
- line-height mode/value;
- before/after spacing;
- start/end/first-line indentation;
- list/numbering reference;
- keep/break/widow/orphan policy;
- border/background;
- columns through containing page/section frame where appropriate.

Decorative gradients, outlines, and shadows require explicit PDF parity tests before support. Unsupported combinations should be unavailable rather than previewed inaccurately.

## 10. Justification and Kashida

Do not implement Kashida by inserting visible Unicode characters into canonical text. Justification is a layout operation. The selected shaping/layout engine must support script-appropriate expansion or use conservative spacing approved by typographic review.

The final behavior is an open decision requiring comparisons with professionally typeset Urdu books. Users need at least left, center, right, start, end, and an approved justified mode.

## 11. Font fallback and substitution

Use an explicit ordered fallback policy based on script and required code-point coverage. Record substitutions as layout warnings. PDF export must embed every actually used font subset/full font as licensing permits.

A project package should include permitted custom fonts or record them as external requirements. Restore must explain missing/restricted fonts before changing appearance.

## 12. Acceptance evidence

Typography is accepted only after:

- automated fixture preservation tests;
- screenshot/golden comparisons on minimum and target Android devices;
- PDF extraction and embedding checks;
- overlay/comparison of preview and PDF line/page breaks;
- review by fluent Urdu/Arabic readers;
- physical sample printing at representative sizes.

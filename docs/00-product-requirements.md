# Product requirements document

## 1. Product statement

Urdu Book Writer is an Android application that enables religious scholars to write, organize, format, design, preview, and export complete Urdu and Arabic books from a phone. It must replace fragile workflows involving general-purpose design apps, repeated manual page adjustment, and printing-press format rejection.

The app combines a long-form structured editor with a print-layout engine. It is intentionally not an unrestricted poster editor. Advanced visual design exists to serve book pages, titles, front matter, covers, and occasional special pages.

## 2. Target audience

### Primary user

An Urdu-speaking religious scholar who:

- writes Masail, lessons, commentary, translations, references, or other religious material;
- may combine Urdu and Arabic in the same document;
- understands scholarship but may have limited technical confidence;
- uses an Android phone, potentially with limited memory and storage;
- wants ownership of local files and may have unreliable internet access;
- needs a printable result accepted by Pakistani printing presses.

### Secondary users

- assistants who type or format material for scholars;
- small religious publishers;
- teachers compiling notes or course books.

Collaboration, organizations, and cloud publishing are not first-release requirements.

## 3. Product goals

1. Make writing a long Urdu/Arabic book manageable on a small screen.
2. Render both scripts correctly, including ligatures, Kashida behavior, diacritics, Quranic marks, and mixed-script runs.
3. Automatically transform structured content into stable printable pages.
4. Give non-technical users safe defaults and advanced users precise controls.
5. Produce professional, searchable, scalable PDF output with embedded fonts.
6. Preserve user work through robust local autosave, recovery, backup, and undo/redo.
7. Remain responsive on supported low-end Android devices.
8. Operate without an account or required network connection.

## 4. Non-goals for the first release

- iOS, desktop, or web applications;
- real-time collaboration;
- cloud synchronization;
- AI writing or rewriting;
- spell checking or grammar correction;
- social publishing;
- general-purpose poster, logo, or image design;
- password-protected projects;
- mandatory online fonts or services;
- full arbitrary editing of every imported PDF.

## 5. Core experience

### 5.1 Create a book

The user starts a project through a guided setup:

1. book title and optional author;
2. a small set of press-compatible page presets;
3. binding and margin preset;
4. a visual theme and default Urdu/Arabic fonts;
5. optional sample front matter.

Every choice must display a plain-language explanation and visual preview. Advanced custom values are hidden initially.

### 5.2 Organize a large book

A project uses a hierarchical outline. The user can add, rename, duplicate, reorder, collapse, and delete supported nodes. Required initial node types are book, part, chapter, section, and content block. UI labels may use localized terminology, while the underlying model remains generic.

The outline provides search, current-location highlighting, completion-independent navigation, and fast loading without rendering the whole book.

### 5.3 Write content

The default writing surface is a continuous, distraction-reduced editor scoped to one chapter or section. It is not a tiny full-page canvas. The user writes and formats content while the system handles page flow.

A separate paginated preview shows the exact intended output. On capable devices, a split or quick-toggle workflow may be provided, but typing performance takes priority over simultaneous preview updates.

### 5.4 Format content

Users can apply character, paragraph, and reusable semantic styles. Required controls include:

- font family and imported fonts;
- font size, weight where supported, italic where supported, underline, strike-through;
- text and background color;
- opacity for decorative content;
- alignment, indentation, line spacing, paragraph spacing;
- lists and multilevel numbering;
- borders, rules, columns, and drop caps where technically valid;
- reusable styles for body, headings, quotations, notes, captions, and custom roles;
- copy formatting and paste formatting;
- local overrides so one heading may differ without changing every heading.

Decorative gradients, shadows, outlines, rotation, and precise positioning belong in advanced design controls and should not be encouraged for normal body text.

### 5.5 Add book elements

The complete-book workflow must support:

- title page;
- copyright/publication page;
- dedication and preface;
- generated table of contents;
- chapters and sections;
- headers and footers;
- page numbers;
- footnotes;
- images, captions, shapes, borders, and tables;
- blank and intentionally designed pages;
- index or references as a later phase if not included in MVP;
- front cover and complete print cover only after print requirements are validated.

### 5.6 Preview and export

Users can inspect single pages and right-to-left facing-page spreads. Preview overlays can show margins, gutter, bleed, trim, and safe area. Export supports the full book, selected outline nodes, page ranges, and individual pages.

The default PDF must preserve vector text, searchable/selectable Unicode content, embedded fonts, images at suitable print resolution, correct RTL page order, and consistent pagination.

## 6. Offline and ownership requirements

- No sign-in is required.
- Writing, formatting, preview, project management, and standard export work offline.
- Projects are stored locally.
- Users can create and restore a portable project-backup package even without cloud sync.
- No app watermark or branding is added to content.
- No project content is transmitted without a separate, explicit online feature and informed consent.

## 7. Business model

The intended model is a one-time purchase. The app must not deliberately degrade exported work through watermarks. Purchase restoration and Play Store licensing behavior will be specified before implementation.

## 8. Success metrics

Before release, the product should demonstrate:

- no content loss in persistence interruption and recovery tests;
- correct reference rendering for approved Urdu and Arabic test documents;
- successful export of a representative long book without out-of-memory failure;
- PDF acceptance by a representative set of Pakistani printing presses;
- successful completion of create, write, preview, and export tasks by target users without developer assistance;
- acceptable typing latency and chapter navigation on the minimum supported device;
- deterministic pagination for the same project, fonts, and export settings.

## 9. MVP release boundary

The MVP includes project creation, structured outline, chapter editor, core Urdu/Arabic typography, reusable styles with overrides, automatic pagination, headers/footers/page numbers, images, local autosave, undo/redo, search/replace, word statistics, print preview, project backup, and high-quality full/partial PDF export.

Complex cover imposition, OCR, arbitrary PDF editing, CMYK/PDF/X certification, advanced indexing, and optional online services are separate validated phases.

## 10. Product risks

- High-quality Nastaliq shaping and line measurement may differ between screen and PDF renderers.
- Bundling many fonts increases app size and may violate font licenses.
- General-purpose rich-text editors may not support reliable long-document pagination.
- Imported PDFs may be scanned, use non-Unicode glyph mappings, or contain unlicensed embedded fonts.
- Exact press requirements vary; unsupported claims about “press-ready” output create user harm.
- Very large projects require lazy loading and incremental layout rather than an “unlimited” in-memory document.

Every relevant work order must include tests or a validation study addressing these risks.

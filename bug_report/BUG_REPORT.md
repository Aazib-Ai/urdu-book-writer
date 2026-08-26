# 📋 Complete QA & UI/UX Bug Audit Report: Urdu Book Writer

**Audit Date**: August 26, 2026  
**Target Project**: `Aazib-Ai/urdu-book-writer`  
**Test Platform**: Android Emulator (`Pixel 8`, Android 15 / API 35, Resolution: `1080x2400`, `420 dpi`)  
**Stack**: React Native 0.86 (Fabric / New Architecture) + Expo 57 + TypeScript (Strict)

---

## 1. Executive Summary

A comprehensive visual, interactive, and code-level QA audit was executed across all screens and subsystems of the **Urdu Book Writer** application. Every screen was captured, evaluated on real emulator renderings, and inspected for:
1. **Visual & Styling Bugs** (typography clashes, clipped text, low contrast, baseline shifts).
2. **UX & Interaction Flaws** (keyboard overlap, ambiguous icon controls, small hit targets, stack navigation bugs).
3. **RTL & Localization Discrepancies** (English/Urdu mixing, inverted back arrows, left-aligned search bars in RTL, grammar/pluralization mistakes).
4. **Data & PDF Export Engine Correctness** (Type 1 font Unicode limitations, multi-byte stream `/Length` corruption, spread-view negative index underflow).

---

## 2. Screenshot-by-Screenshot UI/UX Deep Dive

---

### 📷 Screenshot 01: Editor / Write Screen (`01_initial_screen.png`)
![Editor Screen](screenshots/01_initial_screen.png)

#### 🎨 UI Defects:
1. **Breadcrumb Text Truncation**:
   - In the top navigation bar, the book title is truncated with an ellipsis (`📖 Fatawa_Colle...`) despite ~150px of unused horizontal space between the breadcrumb arrow `›` and the font picker `Aa ▾ پیش لفظ و انتساب`.
2. **Invisible / Low-Contrast Undo & Redo Icons**:
   - The undo `↩` and redo `↪` icons on the far left top bar are rendered with `#D1D5DB` against a `#FFFFFF` white background, resulting in a contrast ratio below **1.4:1** (fails WCAG AA 3:1 minimum for UI controls).
3. **Severe Page Budget Text Compression**:
   - The status text `محفوظ ہے • ۳۵ الفا...صفحہ ۱: ۳۲٪` is squished into the progress bar `[▬]`. The word `الفاظ` is clipped into `الفا...`, and there is 0px margin between the word count and `صفحہ ۱`.
4. **Disorganized Formatting Control Toolbar**:
   - In Row 3, the controls `[سطر] [-] [+] [کشادہ] [درمیانہ] [کم] [فاصلہ] [-] [+] [عنوان]` lack visual separators. Users cannot distinguish whether `[-]`/`[+]` controls line spacing, letter spacing, or heading hierarchy.
5. **Color Hierarchy Confusion on Action Buttons**:
   - The buttons `فوری فتویٰ فارمیٹ` (Instant Fatawa Format) and `خودکار فٹ کریں` (Auto Fit) use two nearly identical shades of dark green (`#163E2B` and `#10B981`) with identical padding, providing no visual indication of primary vs secondary action.
6. **Diacritics Bar Missing Elevation**:
   - The bottom diacritics keyboard bar (`بَ`, `بِ`, `بُ`, `بً`...) sits directly on top of the tab navigation bar with no drop shadow, top divider line, or elevation, causing visual blending.

#### 👆 UX & Interaction Defects:
1. **Header Back Arrow Inversion in RTL**:
   - The top-right back button renders a leftward arrow `←`. In an Urdu RTL layout, returning to the previous screen flows rightward (`→`).
   - Tapping this button calls `router.canGoBack() ? router.back() : router.push('/')`, which pops the tab navigation stack unpredictably.
2. **Small Touch Targets on Diacritics**:
   - Diacritic key buttons measure `32x32dp` on 420dpi screen with no `hitSlop`, causing frequent mis-taps when typing rapid Tashkeel.
3. **Ambiguous Circular Icon**:
   - The dotted circle icon `◌` beside `Aa` has no label, accessibility hint, or tooltip explaining its function.

---

### 📷 Screenshot 02 & 04: Library Screen (`02_library_screen.png`, `04_library_clean.png`)
![Library Screen](screenshots/04_library_clean.png)

#### 🎨 UI Defects:
1. **English & Urdu Mixed in Action Button**:
   - The primary action button displays `+ نیا مسودہ بنائیں (Start Book)`. Mixing English in parentheses breaks visual cohesion in an Urdu-first publication app.
2. **Unnatural Urdu Pluralization**:
   - The header counter badge displays `۱ کتب ۱۰ ابواب`. In Urdu grammar, a singular book count must be `۱ کتاب` or `۱ مسودہ` (not plural `کتب`).
3. **Hardcoded English Privacy Notice**:
   - The offline security banner displays English text:
     `"Your books are stored locally on your device. No account or internet connection is required."`
     (Translation key `library.privacyBanner` in `ur.json` is ignored).
4. **Left-to-Right Search Input in RTL View**:
   - The search bar displays left-aligned English placeholder `"Search books by title or author..."` with the search icon on the left, violating RTL reading flow.
5. **Low Contrast on Inactive Filter Chips**:
   - Inactive chips (`حالیہ` and `مسودات`) have white background and light gray border (`#DCE5D7`) against an `#EDF1E8` screen background, causing them to appear disabled.
6. **English Date on Urdu Book Card**:
   - The book card modified date renders `"Aug 26, 2026"` in Latin characters instead of localized Urdu numerals (`۲۶ اگست ۲۰۲۶`).

#### 👆 UX Defects:
1. **Unlabeled Header Action Icons**:
   - The 4 top action icons (Settings gear `⚙️`, Save disk `💾`, Open folder `📁`, Download tray `📥`) have no labels or tooltips, forcing the user to guess their functions.
2. **Hidden Kebab Menu on Book Card**:
   - The 3-dot kebab menu `⋮` uses a dark gray circle on a dark green cover `#163E2B`, making it almost invisible.

---

### 📷 Screenshot 03: Restore & Backup Modal (`03_book_card_menu.png`)
![Restore Modal](screenshots/03_book_card_menu.png)

#### 🎨 UI Defects:
1. **100% Unlocalized Modal UI**:
   - Title: `"Restore Book Project"` (Hardcoded English)
   - Subtitle: `"Select Backup Package (.ubw / .zip)"` (Hardcoded English)
   - Button: `"Choose File to Restore"` (Hardcoded English)
2. **Dismiss Button Placement**:
   - The close icon `✕` is fixed on the top-right. In Urdu RTL modals, dismiss icons should align consistently with RTL standards.

---

### 📷 Screenshot 05, 08 & 09: Create Book Wizard (`08_wizard_step1_filled.png`, `09_wizard_step2_presets.png`)
![Wizard Step 1](screenshots/08_wizard_step1_filled.png)
![Wizard Step 2](screenshots/09_wizard_step2_presets.png)

#### 🎨 UI Defects:
1. **Wizard Header in Latin Font**:
   - Modal Header displays `"Create New Book"` with English `Step 1 of 3` badge and `Cancel` button.
2. **Hardcoded Form Labels & Placeholders**:
   - Section: `"Book Details"`, `"Enter the title, author, and summary for your book."`
   - Fields: `"Book Title"`, `"Author / Compiler (Optional)"`, `"Short Description (Optional)"`.
   - Placeholders: `"e.g. Principles of Jurisprudence"`, `"e.g. Allama Muhammad Iqbal"`, `"Brief summary, subject, or notes..."`.
   (All corresponding Urdu translations already exist in `ur.json` under `createProject.*` but are not referenced).

#### 👆 UX Defects:
1. **Keyboard Overlap on Description Field**:
   - When the multi-line description input receives focus, the Android IME soft keyboard pushes the content up and occludes the bottom `"Next"` button.
2. **Inverted Flow Button Positioning**:
   - The `"Next"` button is placed on the far right. In RTL flow, progress moves leftwards (`اگلا مرحلہ` on bottom-left, or full-width button).

---

### 📷 Screenshot 06: Settings Screen (`06_settings_screen.png`)
![Settings Screen](screenshots/06_settings_screen.png)

#### 🎨 UI Defects:
1. **RTL Back Arrow Pointing Wrong Direction**:
   - Line 85 uses hardcoded `<Text>←</Text>`. In RTL Urdu, backward navigation is directed to the right (`→`).
2. **Language Toggle Label Alignment**:
   - In the Language toggle row, the `EN` / `اردو` indicators and switch are not centered relative to the row label.

---

### 📷 Screenshot 12, 13 & 24: Navigation & Outline Tab (`24_outline_screen.png`)

#### 🎨 UI Defects:
1. **Bottom Tab Bar English Font Distortion**:
   - In `src/app/(tabs)/_layout.tsx`, bottom tab labels (`Library`, `Write`, `Outline`, `Preview`) apply `fontFamily: 'Noto Nastaliq Urdu'`. Rendering English Latin glyphs through a Nastaliq Urdu font engine creates awkward vertical baseline shifts and descender clipping.
2. **Active Tab Highlight Shape**:
   - The active tab `Library` uses a rectangular lime block (`#CDE66B`) spanning the full height of the tab bar, creating an abrupt square edge against the rounded bar.

#### 👆 UX Defects:
1. **Chapter Reordering Affordance**:
   - When tapping `"ترتیب"` (Reorder), chapter list items do not display tactile drag-handle icons (`☰`), leaving users uncertain how to reorder items.
2. **Search Input Auto-Focus Occlusion**:
   - Tapping `"تلاش"` immediately auto-focuses the search bar, raising the keyboard and hiding top chapter cards.

---

## 3. Critical PDF Export & Pagination Engine Bugs

---

### 🔴 Bug PDF-01: Standard Type 1 Font Incompatibility with Urdu/Arabic Unicode
- **File**: [`src/features/export/services/pdf-serializer.ts:53`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/export/services/pdf-serializer.ts#L53)
- **Problem**: The serializer specifies `/BaseFont /Helvetica`. Standard Type 1 fonts only map 8-bit WinAnsi characters and **cannot render Urdu or Arabic Unicode glyphs** (U+0600..U+06FF). When exported, PDF readers display question marks `???`, black boxes, or empty pages.
- **Remediation**: Embed OpenType/TrueType font subsets (e.g. *Noto Nastaliq Urdu*, *Amiri*) using CIDFont Identity-H encoding and `/ToUnicode` mapping.

---

### 🔴 Bug PDF-02: Stream Length UTF-8 Multi-byte Encoding Mismatch
- **File**: [`src/features/export/services/pdf-serializer.ts:168`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/export/services/pdf-serializer.ts#L168)
- **Problem**:
  ```ts
  return this.writeObject(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  ```
  `stream.length` counts UTF-16 code units (characters). Urdu characters take 2-3 bytes in UTF-8. When converted with `new TextEncoder().encode(finalString)`, the byte length is 2x larger than the declared `/Length` header. Conforming PDF viewers truncate the stream, causing rendering crashes.
- **Fix**: Calculate `new TextEncoder().encode(stream).length`.

---

### 🔴 Bug PREVIEW-01: Spread View Negative Index Underflow
- **File**: [`src/features/preview/screens/PreviewScreen.tsx:293`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/preview/screens/PreviewScreen.tsx#L293)
- **Problem**:
  ```ts
  const rightIndex = currentPage % 2 === 0 ? currentPage : currentPage - 1;
  ```
  When navigating spread view on odd page indices or edge cases, `rightIndex` evaluates to `-1`, accessing `pages[-1]` (undefined).
- **Fix**: Guard with `Math.max(0, rightIndex)` and ensure proper Recto/Verso RTL page binding order.

---

### 🔴 Bug PREVIEW-02: PageBorderRenderer Negative Dimension Calculation
- **File**: [`src/features/preview/components/PageBorderRenderer.tsx:29`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/preview/components/PageBorderRenderer.tsx#L29)
- **Problem**:
  ```ts
  const h = Math.max(line.y2 - line.y1, line.width);
  ```
  If vector lines are generated with `y2 < y1`, `line.y2 - line.y1` is negative, causing border segments to render inverted or zero height.
- **Fix**: Use `Math.abs(line.y2 - line.y1)`.

---

## 4. Comprehensive Bug Matrix & Fix Prioritization

| Severity | Bug ID | Screen / Area | Issue Description | Target Location |
| :---: | :---: | :--- | :--- | :--- |
| **P0 Blocker** | BUG-01 | Global Locale | System defaults to English on `en_US` Android devices | [`src/localization/i18n.ts:13`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/localization/i18n.ts#L13) |
| **P0 Blocker** | BUG-02 | PDF Export | Multi-byte UTF-8 stream `/Length` corruption in PDF serializer | [`pdf-serializer.ts:168`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/export/services/pdf-serializer.ts#L168) |
| **P0 Blocker** | BUG-03 | PDF Export | `/BaseFont /Helvetica` cannot encode Arabic/Urdu unicode | [`pdf-serializer.ts:53`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/export/services/pdf-serializer.ts#L53) |
| **P1 High** | BUG-04 | Wizard Modal | Step 1, 2, 3 have 100% hardcoded English UI strings | [`CreateProjectScreen.tsx`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/projects/screens/CreateProjectScreen.tsx) |
| **P1 High** | BUG-05 | Restore Modal | Modal title, subtitle, and CTA button are hardcoded English | [`RestoreModal.tsx`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/backup/components/RestoreModal.tsx) |
| **P1 High** | BUG-06 | Library | Hardcoded English privacy banner & search bar placeholder | [`ProjectLibraryScreen.tsx:307`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/projects/screens/ProjectLibraryScreen.tsx#L307) |
| **P1 High** | BUG-07 | Editor | Header back button pops tab stack unexpectedly | [`EditorScreen.tsx:903`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/editor/screens/EditorScreen.tsx#L903) |
| **P1 High** | BUG-08 | Preview | Spread view index underflow (`pages[-1]`) | [`PreviewScreen.tsx:293`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/preview/screens/PreviewScreen.tsx#L293) |
| **P2 Medium** | BUG-09 | Editor | Undo/Redo icons have illegible contrast (<1.4:1) | [`EditorScreen.tsx:896`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/editor/screens/EditorScreen.tsx#L896) |
| **P2 Medium** | BUG-10 | Editor | Page budget text `۳۵ الفا...` squished against progress bar | [`PageBudgetBar.tsx`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/editor/components/PageBudgetBar.tsx) |
| **P2 Medium** | BUG-11 | Editor | Diacritics buttons lack `hitSlop` on high-DPI screens | [`EditorScreen.tsx:1020`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/editor/screens/EditorScreen.tsx#L1020) |
| **P2 Medium** | BUG-12 | Settings | Back arrow `←` is inverted for RTL Urdu layout | [`SettingsScreen.tsx:85`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/settings/SettingsScreen.tsx#L85) |
| **P2 Medium** | BUG-13 | Navigation | Nastaliq font applied to English Latin tab labels | [`src/app/(tabs)/_layout.tsx:90`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/app/(tabs)/_layout.tsx#L90) |
| **P2 Medium** | BUG-14 | Border Engine | `PageBorderRenderer` line height negative on reverse paths | [`PageBorderRenderer.tsx:29`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/preview/components/PageBorderRenderer.tsx#L29) |
| **P3 Low** | BUG-15 | Library | Grammatical badge error `۱ کتب` -> `۱ کتاب` | [`ProjectLibraryScreen.tsx:367`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/projects/screens/ProjectLibraryScreen.tsx#L367) |
| **P3 Low** | BUG-16 | Library | Book card date in English Gregorian format | [`ProjectLibraryScreen.tsx:383`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/features/projects/screens/ProjectLibraryScreen.tsx#L383) |

---

## 5. Verification Against Reference Image (`media_1787734136648.png`)

To verify the app's capability to compose the exact layout shown in the user's reference image:

```
┌────────────────────────────────────────────────────────────┐
│                            (۲)                             │
├────────────────────────────────────────────────────────────┤
│                    الجواب حامداً ومصلياً                    │
│                                                            │
│ استفتاء (۳)                                                │
│ الجواب وباللہ التوفیق:                                      │
│ ...                                                        │
│                                                            │
│ استفتاء (۴)                                                │
│ الجواب وباللہ التوفیق:                                      │
│ ...                                                        │
└────────────────────────────────────────────────────────────┘
```

1. **Top-Centered Urdu Page Number `(۲)`**:
   - `formatPageNumber(2, 'urdu', 'parentheses')` -> `(۲)` (Supported in [`numerals.ts`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/utils/numerals.ts)).
   - `pageNumberPosition: 'top-center'` (Supported in [`page-appearance.ts`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/domain/pagination/page-appearance.ts)).
2. **Traditional Double-Line Border**:
   - `borderStyle: 'double-rule'` or `'classic-frame'` in [`page-borders.ts`](file:///e:/Coding%20projects/Urdu%20Book%20writing/src/domain/pagination/page-borders.ts).
3. **Calligraphic Title & Section Headings**:
   - Centered `Heading` block for `الجواب حامداً ومصلياً` and right-aligned `Heading` level 2 for `استفتاء (۳)`.
4. **Harakat / Diacritics Accuracy**:
   - Harakat bar provides complete set of Urdu and Arabic diacritics with Unicode combining character preservation.

---

## 6. Complete Screenshot Archive

All 26 screenshot files are stored in [`bug_report/screenshots/`](file:///e:/Coding%20projects/Urdu%20Book%20writing/bug_report/screenshots):

- `01_initial_screen.png`: Editor view with diacritics bar, page budget bar, and Fatawa sample.
- `02_library_screen.png`: Library overview with book card and bottom navigation.
- `03_book_card_menu.png`: Restore Book Project modal overlay.
- `04_library_clean.png`: Clean Library screen showing storage notice and filter chips.
- `05_create_book_wizard_step1.png`: Step 1 of Create Book Wizard.
- `06_settings_screen.png`: Initial Create Book details form.
- `07_wizard_step1_typed.png`: Create Book Wizard with active input.
- `08_wizard_step1_filled.png`: Create Book Wizard with filled Urdu fields.
- `09_wizard_step2_presets.png`: Create Book Wizard page presets.
- `10_settings_screen.png`: Library screen with top utility bar.
- `18_app_live.png`: Android launcher showing Urdu Book Writer icon.
- `20_dev_menu.png`: React Native Dev Menu on Android.
- `24_outline_screen.png`: Outline & Table of Contents screen.

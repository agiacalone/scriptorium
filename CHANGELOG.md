# Changelog

All notable changes to Scriptorium are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

### Fixed
- **Exam reading list: dead Cornell handout links.** `companion-to:` linked
  `[[<topic>_cornell_handout]]`, which Obsidian looks up as a `.md` file, but the
  handout is only a PDF, so a click made an empty note. The links now name the
  `.pdf`.
- **Exam reference sheet: blanks in code spans, takeaway slots, stray
  sources.** Found reviewing the Fa26 Exam 3 sheets. (1) A blank inside a code
  span printed as literal `\_\_\_` in the PDF, because `blankOut` escaped every
  blank and Markdown does not unescape inside backticks; blanks in code are now
  left bare. (2) The Cornell "takeaway" lines (`...: _______.`, answered with a
  sentence of commentary) were printed as fill-ins no reading answers, and their
  lead text gave away neighbouring blanks ("Something the individual KNOWS");
  `isTakeawaySlot` drops them, reading only the answer's word count. (3) A gap
  left between a blank and the punctuation after it (`_______ ;`) is closed.
  (4) `Reading Qn` / `study Qn` citations, which name question sets the students
  never received, now print as *Lecture notes*. (5) NIST SP 800-63B links to
  the current revision, 800-63B-4.

### Added
- **Fact sheets for case studies (`--artifact fact-sheet`).** A one-page,
  student-facing reference card per named case study (a botnet, a breach, an
  outage): a facts table, grouped bullets such as removal and prevention steps,
  and a linked *Sources* line. The Cornell handout teaches a case and withholds
  part of it; the fact sheet is what a student keeps afterwards. Facts are a new
  role tag in the lecture main, `#fact [case:: Name]`, with `[label::]` for a table
  row or `[group::]` for a bullet (`#steps` numbers a group). A `#case-study` with
  the same `[case::]` supplies the opening paragraph. A fact without `[case::]` is
  a hard error, and one inside a numbered section is a warning, since facts live
  under an unnumbered `## Fact sheet: <case>` heading that section-walking artifacts
  never read. The sheet is skipped, with no file written, when a lecture has no
  facts, so `all` is unchanged for every existing lecture. First built for Mirai in
  CECS 378's Denial of Service lecture, from the CISA alert TA16-288A. The PDF is
  tagged; veraPDF's PDF/UA-1 check reports one advisory rule (7.1-3), from the shared
  preamble rather than the table, like the lecture notes' remaining finding.

### Fixed
- **Links in LaTeX handouts.** A Markdown link (`[OSTEP](https://…)`) printed as
  raw Markdown, and a vault wikilink (`[[note|alias]]`) leaked into a Cornell case-study
  row. A Markdown link now renders as `\href`, and a wikilink prints as its alias, or
  as the note's name when it has none. The Cornell reference list also wraps bare URLs in
  `\url{}`, so they break across lines. A Wayback Machine link, whose address contains a
  second `http://`, stays one link. Found rebuilding the CECS 326 memory-management
  handout after its references moved to OSTEP.
- **Lecture notes that produced no PDF.** The lecture-notes and quiz preamble drew its
  boxes with mdframed, which breaks the PDF tag structure, and the briefing layout passed
  `itemsep`, `leftmargin` and `parsep` inline to `itemize`, which the tagged list code
  rejects. Each box and list raised LaTeX errors. A short lecture still compiled, but a
  long one reached TeX's 100-error limit and produced no PDF; the CECS 326 I/O notes
  never had one. Boxes are now tcolorbox, with the same colours and spacing, and the inline
  list options are reduced to `topsep` (the rest come from `\setlist`). Every valid lecture's
  notes now compile with no LaTeX errors, and veraPDF's PDF/UA failures on a typical file
  fall from about 4,700 untagged items to about 65. The remainder is one check per box
  (tagged text inside the frame's artifact), from tcolorbox's own tagging. `≪` and `≫`
  are also mapped, since the I/O notes use `≪`.
- **Cornell handouts: the same tagging errors.** The Cornell preamble used mdframed for
  the objectives, vocabulary, KEY, section-banner and summary boxes, which raised 200–310
  LaTeX errors per handout. They are now tcolorbox, with the same colours, rules and
  spacing; every handout compiles with no LaTeX errors, and veraPDF's untagged-content
  failures fall from about 3,000 per handout to 100–260. Two layout fixes came with it.
  The section banner now ends in `\nobreak`, because tcolorbox's after-skip is a legal
  page break and stranded banners at the foot of a page. Its `\needspace` drops from 14
  lines to 4, because the banner is already glued to its unbreakable table and the
  larger reservation pushed whole sections to the next page. Page counts match the old
  handouts or are one shorter. `‖`, `⊇`, `⊃`, `∪`, `∩` and `∅` are now mapped; the
  access-control handout silently dropped `⊇`.

### Added
- **Reference sheets can link any source.** A lecture main may carry a `citation-urls:`
  list in its frontmatter mapping a citation to a URL, and the exam reference sheet
  links that citation wherever it appears. Before, only RFCs, NIST SPs, FIPS
  publications and OSTEP chapters were linked, so a case study such as SHAttered
  printed as plain text and students had no way to reach it. Found reviewing the
  CECS 378 Fa26 Exam 1 sheet, which also listed SHAttered twice under two
  spellings; the fix there is one citation string in the lecture main.
- **`docs/grading-handoff.md` — signpost to where grading lives.** Scriptorium authors
  content and has no grader; two of its artifacts (the Classroom README lab/programming
  variant, and the question bank) hand off to the grading side of the suite. The new doc
  points content authors to where the grading info lives — lectern's `docs/grading-types.md`
  (pick a grading type) and `docs/assignment-authoring.md`, and oracle's `docs/grading-model.md`
  (engine mechanics) — plus `reg-exam-build`/`reg-exam-verify` for exams from the bank. Linked
  from the README suite section and the SKILL.md exam/README callouts.

### Fixed
- **PDF/UA-1 metadata remediation (ADA Title II, issue #7).** Both shared preambles now declare
  `\DocumentMetadata{…pdfstandard=ua-1,pdfversion=1.7,…}` (writes the PDF/UA-1 identifier into XMP and
  forces the PDF-1.7 header PDF/UA-1 requires — the default `\DocumentMetadata` output is PDF 2.0) and add
  `\hypersetup{pdftitle={<title>},pdfdisplaydoctitle=true}` (satisfies `dc:title` + the `DisplayDocTitle`
  ViewerPreference). Driven red→green against **veraPDF 1.30.2**: the example artifacts went from 4–6
  failed PDF/UA-1 rules each to **quiz + quiz key fully compliant (0 failures)** and lecture-notes +
  Cornell handout + key down to a **single** remaining rule (clause 7.1 t3 — colortbl `\cellcolor`/
  `\columncolor` and an `mdframed` fill emit *untagged decorative content* that still needs `/Artifact`
  marking; a known colortbl+tagging limitation, tracked as the final remediation step). Unit-tested in
  `lib/{tex-helpers,cornell-tex}.test.js`.
- **Generated artifacts + LaTeX intermediates no longer litter the topic root.** `generate.js`
  defaulted `--out` to `path.dirname(mainPath)`, so a no-`--out` run dropped every `.tex`/`.pdf`/`.md`
  artifact — plus pdflatex's `.aux`/`.log`/`.out`/`.nav`/`.snm`/`.toc` scratch — directly beside the kept
  `_lecture_main.md` source, drifting the classes-layout-doctrine (hit `intro_to_compsec` +
  `999/ac_measurement_principles`). Now the default output is a `products/` subdirectory beside the
  source (`lib/out-dir.js` `resolveOutDir`; explicit `--out` still honored verbatim), and
  `compileLatex` sweeps its intermediates after each successful compile, leaving only the `.tex` and
  `.pdf` (`lib/latex-clean.js` `cleanupLatexAux`; never touches the `.tex`/`.pdf` or other decks' files).
  Covered by `lib/out-dir.test.js` + `lib/latex-clean.test.js`; verified end-to-end on the example lecture.
- **Restored the Cornell handout in-class answer key.** The `[topic]_cornell_handout_key.pdf`
  output — added in `7cd5307` ("feat: in-class answer key for the Cornell handout") — was
  silently dropped by `f085e277` ("chore: catch up installed-skill drift"), the 2026-05-14
  amnesty commit that overwrote the canonical generator with a drifted installed-skill copy
  predating the feature. From then on, every regenerated lecture produced only the student
  handout; the key was gone. Re-implemented against the current markdown-monolith generator:
  `generateCornellHandout` now returns `{ handoutTex, keyTex }` (mirroring the quiz generator),
  `lib/cornell-tex.js` regains the `\ifanswers` toggle, the `*** ANSWER KEY — INSTRUCTOR USE
  ONLY ***` banner, and `substituteAnswers` (rose-bold reveal, one answer per `_______` run from
  the `#blank` `[answer:: …]` field; `#vocab` definitions revealed in the key). `generate.js`
  writes and compiles both PDFs. Regression coverage added in `generators/cornell-handout.test.js`.
- **Restored and generalized `--mark-used <term>`.** The flag was parsed by `generate.js` but did
  nothing — its implementation lived in the exam generator's `markUsedTag()` and was removed with the
  exam path in `c087cab` ("retire exam generator"), leaving the flag wired to nothing. Reimplemented as
  `generators/mark-used.js` (`markUsedTags`), generalized from "mark the questions an exam picked" to
  "mark every deck item this build used": after a clean build, every tagged content bullet that survives
  the active semester filter gets `#used/<term>` appended in the source `_lecture_main.md` (idempotent;
  drafts and untagged prose skipped; respects `--semester`/`--strict-semester`). `generate.js` reports
  `tagged N item(s) … M already tagged`. Makes the documented `#used/<term>` reproducibility workflow
  actually executable. Covered by `generators/mark-used.test.js`.

### Added
- **`docs/ACCESSIBILITY.md` — audit-grade ADA Title II / WCAG / PDF/UA-1 compliance record.** Documents the
  regulatory scope (Title II, DOJ 2024 rule, WCAG 2.1 AA → PDF/UA-1), the two-tier audit-chain architecture
  (source lints + compiled-PDF validation), the blocking model, the tagging mechanism, the evidence
  (`a11y-report.json` + veraPDF), an honest per-artifact status table, and the maintenance process.
  **§2.1 frames the whole pipeline as a compiler** (source→AST→codegen→backend; tagging = type annotations;
  veraPDF = the type-checker; `--strict-a11y` = `-Werror`) and characterizes the residual clause-7.1-t3
  rule as a **codegen-gap in the LaTeX tagging backend** — experimentally confirmed (a full de-styling left
  the failure unchanged at ~100 untagged items), so it is not fixable from the source. `CLAUDE.md` +
  `AGENTS.md` gained an agent-facing accessibility-gate section; the README links the record.
- **PDF/UA-1 validation gate — the audit chain now checks the *compiled* PDFs (ADA Title II, issue #7 Phase 3).**
  New `lib/a11y/pdfua.js` stage runs after generation over every produced PDF, in two tiers: the
  **veraPDF** CLI (PDF/UA-1 profile — the authoritative deep check of tags, reading order, heading
  hierarchy, and table semantics) when present, else a **`pdfinfo` `Tagged:` smoke-check** fallback. A
  tagged PDF passes the smoke-check but its report row says so explicitly — *no silent pass*: a fallback
  pass is never mistaken for a full PDF/UA pass. `generate.js` appends a `pdf-ua` stage to
  `a11y-report.json`. **Blocking invariant = tagged-presence:** an *untagged* PDF (no StructTreeRoot)
  fails the build (exit 1). **veraPDF's PDF/UA-1 verdict is advisory** — recorded per artifact (`row.ua1`)
  and logged loudly, but it does *not* break the build, because full PDF/UA-1 compliance (XMP UA
  identifier, `dc:title`, `DisplayDocTitle`, content artifacting) is remediation work that shouldn't block
  lecture generation. A future `--strict-a11y` flag can opt into treating the advisory as blocking. Pure
  interpreters + orchestration unit-tested in `lib/a11y/pdfua.test.js`; verified end-to-end on TL2026 with
  veraPDF 1.30.2 installed — 5/5 example PDFs tagged (build passes), all 5 flagged PDF/UA-1 non-compliant
  in the advisory (4–6 rules each: the four metadata/header rules above + untagged header/footer content).
- **Table header cells emit `/TH` (ADA Title II, issue #7 Phase 2 polish — table semantics).** The shared
  preambles enable the LaTeX `table` tagging module (`testphase={phase-III,table}`), and both
  comparison-table emitters (`texComparisonTable`, `cornellComparisonTable`) now wrap their tabular in a
  group-scoped `\tagpdfsetup{table/header-rows={1}}`, marking row 1's cells as `/TH` instead of `/TD`. The
  group keeps the directive local — verified via a pikepdf StructElem scan that a comparison table's header
  becomes `TH` while non-header *layout* tables (e.g. the Cornell two-column cue/notes table) keep `TD`
  with no leak to later tables. Unit-tested in `lib/tex-helpers.test.js` + `lib/cornell-tex.test.js`.
- **GFM comparison tables now flow from source → tagged `/TH` output.** The parser captures Markdown pipe
  tables (`parsed.tables` + `tablesForSection()`), associating each with its enclosing Roman section; the
  lecture-notes and Cornell-handout generators render them through `texComparisonTable` /
  `cornellComparisonTable` (so the `/TH` header tagging above is no longer latent — it ships). Verified on
  the example lecture (a Hard-link vs Symlink comparison table under §III): pikepdf shows **TH=3** header
  cells in both `lecture_notes.pdf` and `cornell_handout.pdf`. Parser + generator coverage in
  `parser/main-parser.test.js`, `generators/lecture-notes.test.js`, `generators/cornell-handout.test.js`.
- **Tagged-PDF emission — every artifact is now a tagged PDF (ADA Title II, issue #7 Phase 2).** The shared
  preambles (`lib/tex-helpers.js` `texPreamble`, `lib/cornell-tex.js` `cornellPreamble`) now emit
  `\DocumentMetadata{lang=en-US,testphase={phase-III}}` ahead of `\documentclass`, enabling LaTeX's
  automatic PDF tagging. Verified on **TeX Live 2026**: lecture-notes, Cornell handout + key, and quiz + key
  all compile to `pdfinfo → Tagged: yes` with a real `StructTreeRoot` (Document → lists with `LI`/`Lbl`/`LBody`,
  tables with `TR`/`TD`). pdflatex tagging works on TL2026, so **no lualatex/fontspec migration was needed** —
  the engine stays pdflatex. Requires a tagging-capable TeX Live (≥2024); on the no-op `tagpdf` stub in
  TL2023 the directive is silently inert (output simply untagged, no error). Covered by new assertions in
  `generators/lecture-notes.test.js` + `generators/cornell-handout.test.js`. Remaining Phase 2 polish:
  table header cells (`\thead{}` → `/TH`), heading-hierarchy outline, figure alt actualtext; then Phase 3
  wires veraPDF PDF/UA-1 validation.
- **ADA audit chain — stages 2+ (source-level lints + machine-readable report).** Extends the Stage 1
  palette-contrast gate (#5/#6) toward issue #7. Three new `lib/a11y/` stages hang off the existing
  `verify.js` runner / `generate.js` gate: `alt-text.js` promotes the parser's first-error `[alt::]`
  check into a stage that collects *every* missing-alt visual with its source line; `color-independence.js`
  is a render-based WCAG 1.4.1 sweep asserting every instructor callout emits its textual `[KIND]` badge
  and every student section banner emits its title (color is never the sole cue); `report.js` is a uniform
  `{stage, ok, rows}` model serialized to `a11y-report.json` so CI can gate on a per-stage status, not just
  console output. `npm run verify:a11y` gains `--out <dir>`; `generate.js` writes the per-run report and now
  gates on all three stages. Covered by `report.test.js`, `alt-text.test.js`, `color-independence.test.js`
  (15 new tests). Tagged-PDF emission (the remaining #7 stages) is blocked on a TeX Live upgrade — the
  on-box TeX Live 2023 ships a no-op `tagpdf` stub; see `docs/plans/wcag-audit-pass-plan.md`.
- **Extended the `examples/` demo beyond the single lecture.** Two more self-contained sample sources — `processes_and_threads_lecture_main.md` (a second CECS 326 topic, tagged `#used/sp26`) and `secure_protocols_478_lecture_main.md` (a CECS 478 topic) — plus `examples/README.md` sections demonstrating four previously-undemonstrated capabilities: the multi-topic `exam-reading-list-cli.js`, course-driven theme selection (blueprint for 326/378 vs **terminal** for 478), the staleness `audit` sub-command, and the `--readme-variant lab` GitHub Classroom variant.

---

## [0.1.0] — 2026-06-19

Rename release: `lecture-materials-assistant` becomes **Scriptorium**, taking its place as the
second tier of the Lectern · Scriptorium · Oracle LMS suite. The skill alias
`lecture-materials-assistant` is preserved so existing installations keep working.

### Added
- Suite framing in README and AGENTS.md: Lectern (registry/gradebook), **Scriptorium**
  (materials generation), Oracle (autograder); Oracle attribution notes its source-available
  license and private repo.
- Operator runbook (`docs/rename.md`) covering the `lecture-materials-assistant` → `scriptorium`
  migration path for installed skills.

### Changed
- Package name and skill entry point renamed `lecture-materials-assistant` → `scriptorium`;
  skill keeps the `lecture-materials-assistant` alias.
- README retitled and rewritten around the Scriptorium suite identity.

---

## [0.0.5] — 2026-06-08

WCAG accessibility gate, the `exam-reading-list` tool, Slidev dependency bump, and a
README refresh that documents the full nine-generator surface.

### Added
- **`exam-reading-list` generator** (`exam-reading-list-cli.js`) — multi-topic per-exam
  study guide that assembles a structured reading list scoped to exactly the topics an
  upcoming exam will cover.
- **WCAG contrast audit chain** (`audit.js`) — runs a contrast check over theme color pairs
  before generation proceeds; blocks output on failures so inaccessible materials can never
  be emitted silently.
- Self-contained runnable lecture sample under `examples/` so new users can verify the full
  pipeline without authoring a real source file.

### Changed
- `@slidev/cli` bumped `^0.49.0` → `^52.16.0` (upstream breaking rename; themes and
  components updated to match).
- Dead `init-spec` npm script dropped from `package.json`.
- README rewritten to document the markdown-monolith workflow and all nine current
  generators; stale `docx` references removed.

### Removed
- **Exam generator retired** — exam builds are now owned by lectern's `reg-exam-build`
  command, which carries per-student serialization, multi-form support, and Gradescope
  integration that belongs at the registry layer, not here.

---

## [0.0.4] — 2026-05-26

Slides pipeline rewritten from scratch with two course-branded Slidev themes.

### Added
- **Blueprint theme** (navy/cyan schematic aesthetic, CECS 378) with `Schematic` and
  `EventChain` custom components.
- **Terminal theme** (phosphor-green monospace/scanline aesthetic, CECS 478).
- `slides.js` rewritten as a Slidev markdown emitter; course field drives
  automatic theme selection (378 → Blueprint, 478 → Terminal).
- `@slidev/cli` scaffolded and both themes registered as local packages.
- Slidev slide-system documentation added; Beamer/LaTeX slide docs removed.

### Fixed
- Cover slide full-height layout and phantom-slide bug (first-slide headmatter fold).
- Stuck Goto autocomplete hidden in generated decks.

---

## [0.0.3] — 2026-05-13 — 2026-04-25

Cornell handout, answer key, bank-csv, and exam-macro work ahead of the exam generator
retirement.

### Added
- **Cornell handout PDF generator** with section-kind color coding (concept /
  definition / example / exercise).
- **In-class answer key** variant of the Cornell handout (separate artifact, same source).
- **`bank-csv` generator** — exports the question bank as a spreadsheet-friendly CSV for
  mail-merge grading workflows.
- Markdown copies of Cornell handout and quiz; documents the living-notes model.
- Markdown lecture-notes generator (`notes-md` artifact).
- LaTeX macros for per-student exam builds: `\studentname`, `\studentserial`, `\issuedto`,
  plus `\@ifundefined`-guarded `answersmode` bridge for `reg-exam-build` keying.

---

## [0.0.2] — 2026-04-12

LaTeX/PDF pipeline replacing the original HTML generators.

### Added
- `lib/tex-helpers.js` — shared LaTeX string-escape helpers and `compileLatex` (spawnSync
  wrapper).
- **`lecture-notes` generator** rewritten to LaTeX/PDF.
- **`study-questions` generator** rewritten to LaTeX/PDF with Bloom taxonomy grouping.
- **`quiz` generator** rewritten to LaTeX/PDF with answer key on a separate page.
- Cornell handout restructured to section-mirroring layout with an accessible color palette.
- Generator overhaul design spec and implementation plan committed to `docs/`.
- Installer script (`install.sh`).

### Fixed
- `texEscape` single-pass regex (was double-escaping backslashes).
- Array-access guards in `deriveQuestions` and section table/callout guards in
  `lecture-notes`.
- `defaultSection()` template placeholders replaced with explicit TODO markers.

---

## [0.0.1] — 2026-04-12

Initial scaffold: `lecture-materials-assistant` Claude Code skill.

### Added
- Initial skill with question bank, pop quiz, Cornell handout, and slide artifacts.
- MIT license (replaces initial GPL-3.0).
- CLAUDE.md with architecture tree and generation flow.
- Reference exam template (plain LaTeX, migrated from LyX).
- Question bank scoped to full topics (~50 questions across four Bloom levels).
- Adversarial-thinking toggle, lab README variant, and generic template.

[Unreleased]: https://github.com/agiacalone/scriptorium/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/agiacalone/scriptorium/compare/v0.0.5...v0.1.0
[0.0.5]: https://github.com/agiacalone/scriptorium/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/agiacalone/scriptorium/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/agiacalone/scriptorium/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/agiacalone/scriptorium/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/agiacalone/scriptorium/releases/tag/v0.0.1

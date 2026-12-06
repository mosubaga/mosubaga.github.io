# Mathematical Transform Methods — implementation report

*Theory, Proofs, Applications, and Problem Solving.* A static HTML/CSS/JS site covering the Fourier, Laplace and Z-transforms ("Zeta" = the Z-transform throughout), migrated from the WordPress draft at `http://localhost/wordpress` and extended.

- **Local URL:** http://localhost:8899/trasnsformation/ (the repo's existing `.claude/launch.json` "site" server)
- **Published URL once pushed:** https://mosubaga.github.io/trasnsformation/ (all links are relative, so the folder works at any path)
- **Status:** built and verified locally; **nothing committed or pushed**.

## Totals

| Item | Count |
|---|---|
| Pages (incl. section indexes, reference, about, search) | 45 |
| Lessons (content pages under Foundations, Fourier, Laplace, Z-transform, Connections) | 26 |
| Worked-example boxes | 59 |
| Theorem boxes / proof boxes | 56 / 47 |
| Exercises, each with hint + full solution | 48 (FT-01–12, LT-01–12, ZT-01–12, MIX-01–12; 4 intro / 5 intermediate / 3 advanced per transform) |
| Interactive diagrams (p5.js, each with alt text + caption) | 35 |
| Python code samples (run at build time, output shown) | 6 |
| Transform-table pairs | Fourier 17, Laplace 18, Z 16 (plus property tables) |

## Page inventory

| # | Page | URL | Ex. boxes | Exercises | Diagrams | Code samples |
|---|---|---|---|---|---|---|
| 1 | Mathematical Transform Methods | `/` | 0 | 0 | 1 | 0 |
| 2 | Foundations | `foundations/` | 0 | 0 | 1 | 0 |
| 3 | Complex Numbers and Exponentials | `foundations/complex-numbers/` | 1 | 0 | 1 | 0 |
| 4 | Integration and Convergence | `foundations/integration-and-convergence/` | 2 | 0 | 1 | 0 |
| 5 | Linear Systems and Convolution | `foundations/linear-systems/` | 3 | 0 | 1 | 0 |
| 6 | A Taste of Complex Analysis | `foundations/complex-analysis/` | 1 | 0 | 1 | 0 |
| 7 | Fourier | `fourier/` | 0 | 0 | 1 | 0 |
| 8 | Fourier Series | `fourier/fourier-series/` | 1 | 0 | 1 | 0 |
| 9 | The Fourier Transform — Definition and Inversion | `fourier/definition-and-inversion/` | 0 | 0 | 1 | 0 |
| 10 | Fourier Transform — Properties and Proofs | `fourier/properties-and-proofs/` | 0 | 0 | 1 | 0 |
| 11 | Fourier — Worked Examples | `fourier/worked-examples/` | 5 | 0 | 2 | 1 |
| 12 | Fourier — Applications | `fourier/applications/` | 1 | 0 | 1 | 1 |
| 13 | The DFT and the FFT | `fourier/dft-and-fft/` | 3 | 0 | 2 | 1 |
| 14 | Fourier — Advanced Topics | `fourier/advanced-topics/` | 1 | 0 | 1 | 0 |
| 15 | Fourier — Exercises | `fourier/exercises/` | 0 | 12 | 0 | 0 |
| 16 | Laplace | `laplace/` | 0 | 0 | 1 | 0 |
| 17 | Laplace Transform — Definition and Convergence | `laplace/definition-and-convergence/` | 3 | 0 | 1 | 0 |
| 18 | Laplace Transform — Properties and Proofs | `laplace/properties-and-proofs/` | 1 | 0 | 1 | 0 |
| 19 | The Inverse Laplace Transform | `laplace/inverse-transform/` | 4 | 0 | 1 | 0 |
| 20 | Laplace — Worked Examples | `laplace/worked-examples/` | 7 | 0 | 1 | 1 |
| 21 | Laplace — Applications | `laplace/applications/` | 3 | 0 | 1 | 1 |
| 22 | Laplace — Advanced Topics | `laplace/advanced-topics/` | 2 | 0 | 1 | 0 |
| 23 | Laplace — Exercises | `laplace/exercises/` | 0 | 12 | 0 | 0 |
| 24 | Z-transform | `z-transform/` | 0 | 0 | 1 | 0 |
| 25 | Z-transform — Definition and ROC | `z-transform/definition-and-roc/` | 2 | 0 | 1 | 0 |
| 26 | Z-transform — Properties and Proofs | `z-transform/properties-and-proofs/` | 2 | 0 | 1 | 0 |
| 27 | The Inverse Z-transform | `z-transform/inverse-transform/` | 4 | 0 | 1 | 0 |
| 28 | Z-transform — Worked Examples | `z-transform/worked-examples/` | 6 | 0 | 2 | 0 |
| 29 | Z-transform — Applications | `z-transform/applications/` | 3 | 0 | 1 | 1 |
| 30 | Z-transform — Advanced Topics | `z-transform/advanced-topics/` | 2 | 0 | 1 | 0 |
| 31 | Z-transform — Exercises | `z-transform/exercises/` | 0 | 12 | 0 | 0 |
| 32 | Transform Connections | `connections/` | 0 | 0 | 1 | 0 |
| 33 | Side-by-Side Comparison | `connections/comparison/` | 0 | 0 | 1 | 0 |
| 34 | Continuous and Discrete | `connections/continuous-and-discrete/` | 1 | 0 | 1 | 0 |
| 35 | Choosing a Transform | `connections/choosing-a-transform/` | 1 | 0 | 1 | 0 |
| 36 | Reference | `reference/` | 0 | 0 | 0 | 0 |
| 37 | Transform Tables | `reference/transform-tables/` | 0 | 0 | 0 | 0 |
| 38 | Notation and Conventions | `reference/notation/` | 0 | 0 | 0 | 0 |
| 39 | Glossary | `reference/glossary/` | 0 | 0 | 0 | 0 |
| 40 | Bibliography and Further Reading | `reference/bibliography/` | 0 | 0 | 0 | 0 |
| 41 | Exercises | `exercises/` | 0 | 0 | 0 | 0 |
| 42 | Mixed Problems | `exercises/mixed-problems/` | 0 | 12 | 0 | 0 |
| 43 | Solutions Index | `exercises/solutions/` | 0 | 0 | 0 | 0 |
| 44 | About | `about/` | 0 | 0 | 0 | 0 |
| 45 | Search | `search/` | 0 | 0 | 0 | 0 |

## Stack, styling and navigation

- **No CMS on the output side.** Plain HTML files, one folder per page (`<section>/<page>/index.html`). WordPress was only *read* (REST export); nothing there was changed. The export is kept in `_build/wp/pages.json` as the backup of the source content.
- **CSS:** your `css/style.css` (Sakura palette), with the font switched to **Mulish** (Zen Maru Gothic as Japanese fallback). New components are in `css/site.css`: header and dropdowns, sidebar, lesson boxes (definition / theorem / proof / example / heads-up / intuition / advanced / try-it), exercise cards, tables, diagrams, code blocks, pager, print styles.
- **JS:** `js/site.js` (menu, KaTeX, deep links that open solutions, code copy, table filters, search), `js/diagrams.js` (all 35 p5.js diagrams, instance mode, lazy-mounted, respects reduced motion), `js/search-index.js` (generated).
- **CDNs (free):** KaTeX 0.16.9, p5.js 1.9.4, Font Awesome Free 6.5.2, highlight.js 11.9.0 (cdnjs); Mulish from Google Fonts. No analytics, no paid services, no secrets.
- **Math renderer:** KaTeX auto-render with `\( … \)` inline and `\[ … \]` display, and site macros `\R \C \N \Z \F \Lap \Zt \dd \e \ii \sinc \rect \ROC \Res \abs`.
- **Navigation:** top menu with dropdowns (Home, Foundations, Fourier, Laplace, Z-transform, Connections, Reference, Exercises, About), a section sidebar, breadcrumbs, previous/next links in reading order, and a client-side search page. Without JavaScript the menu stays visible and every page remains readable.
- **Conventions (on Notation and Conventions page and used everywhere):** angular-frequency FT with \(1/2\pi\) on the inverse; unilateral Laplace from \(0^-\), with derivative rule stated with \(f(0^+)\) where the lesson says so; bilateral and unilateral Z-transform; DFT with \(1/N\) on the inverse; every transform states its ROC.

## Validation performed (actually run)

**Mathematics**
- Exercise answers and the lesson examples were checked symbolically with SymPy: LT-08 partial fractions, the repeated-pole lesson example, LT-09 overshoot (peak 1.2079), the FT-09 integral \(=\pi\), the triangle-pulse transform.
- All 6 Python samples (NumPy, SciPy, SymPy, Matplotlib) run cleanly at build time, and their real output is printed under each sample.
- Diagram parameters match the lessons, e.g. the oscillator (m = 0.5, k = 10), the RLC circuit (10 mH, 1 µF) and the partial-fraction example.

**Browser (Chromium, in the app's browser pane)**
- All 45 pages at 1440 px: no KaTeX errors, no unrendered LaTeX (the only raw LaTeX is the intentional source snippets on About), and no page-wide horizontal overflow.
- All 45 pages at 375 px and at 768 px: no page-wide horizontal overflow. Wide tables and long equations scroll inside their own boxes.
  - Fixed along the way: KaTeX's hidden MathML used to leak out of table scroll boxes on 7 pages.
- All 35 diagrams mount and draw, with no JS errors.
- No broken internal page or anchor links on any page.
- All bibliography links and CDN URLs return 200.
- Search works ("partial fractions" finds 14 pages). Deep links to a solution (e.g. `laplace/exercises/#LT-08-solution`) open it and scroll to it.
- Mobile menu: the toggle opens and closes, submenus open, Escape closes and returns focus, and the sidebar starts collapsed.

**Accessibility**
- Contrast: every visible text element on all 45 pages (with every details element open) was measured against its rendered background, and all now pass WCAG AA.
  - Fixed: the example and heads-up label colours, the outline button, and a theme `.tag` style that was colouring KaTeX equation numbers.
- One h1 per page, a skip link, labelled controls, `aria-expanded` on menu buttons, and native details elements for hints and solutions.
- Each diagram has a text description, and every lesson reads fully without its diagram.

## Not tested (could not be run here)

- Safari, Firefox, and real phones or tablets. All checks used emulated widths in one Chromium-based browser.
- Screen readers (VoiceOver, NVDA). Keyboard behaviour was checked with scripted events, not a full manual Tab walk-through.
- The no-JavaScript view (designed for it, but not checked visually), print output, Lighthouse, and slow-network performance.
- Colours inside code blocks (the highlight.js theme) and canvas plot colours were left out of the text-contrast audit.

## Assumptions and deviations

- **Static site, not WordPress.** The task says all work stays inside `trasnsformation/`, so the content was migrated out of WordPress, not edited in place. The WordPress-specific instructions in §11 are therefore answered for this static build (see below).
- **Palette:** your Sakura colours from `css/style.css`, not the navy/teal the brief suggested, because the task says to use the existing CSS.
- **Diagrams:** interactive p5.js canvases instead of static PNG/SVG files, as the task asked, each with a written description as the fallback. Every plot is computed from its formula.
- **Equation labels:** used where a derivation refers back to itself, e.g. the aligned Parseval proof tagged (P). Most pages need none.
- **Modern Web Guidance:** the `modern-web-guidance` lookup tool was blocked in this environment, so no guide could be consulted. I used standard native patterns instead: details elements, button-driven menus, and `prefers-reduced-motion`.

## How to edit and rebuild

The generator lives in `_build/`. Generated HTML is overwritten on every build, so make edits in `_build/`, not in the HTML.

```bash
cd trasnsformation
python3 -m venv .venv && . .venv/bin/activate
pip install -r _build/requirements.txt
python _build/build.py        # prints page / diagram / exercise totals
```

| File | Holds |
|---|---|
| `_build/pages.py` | Every page: (key, title, menu label, description, icon) in reading order. This drives the menu, breadcrumbs, previous/next links and the sidebar. |
| `_build/wp/pages.json` | Lesson body text migrated from WordPress. |
| `_build/meta.py` | Per-lesson objectives, prerequisites, motivating question, common mistakes, summary and related links. |
| `_build/exdata.py` | All 48 exercises. |
| `_build/extras.py` | Diagram placements, code samples, home page, bibliography additions, and `CONTENT_FIXES` (small text edits to migrated content). |
| `_build/code/*.py` | Python samples. Each is run at build time and its output is pasted into the page. |

- **Add a lesson:** add a tuple to `PAGES` in `pages.py`, put its body in `wp/pages.json` (or in `EXTRA_HTML` in `extras.py`), add a `meta.py` entry, then rebuild. The menu, previous/next links and search update automatically.
- **Add an equation:** write `\( … \)` or `\[ … \]` in the HTML.
  - Use `\begin{aligned} … \end{aligned}` for multi-line steps, with `&amp;` for the alignment `&` inside HTML.
  - Use `\tag{…}` to label an equation.
  - Write `&lt;` and `&gt;` for comparisons (the build escapes these inside math automatically).
- **Add a plot:**
  1. Register it in `js/diagrams.js` with `def('my-name', function (a) { … })`, modelled on an existing one such as `def('gibbs', …)`, using the `Panel` and `Controls` helpers.
  2. Place it with `D(name, at, title, alt, caption)` in `DIAGRAMS` in `extras.py`. `at` is a heading id: the diagram goes after that heading's first block, or before the heading if the id is prefixed with `<`.
- **Add an exercise:** append a dict to the right list in `exdata.py` with:
  - `id`, `level` (`intro` / `intermediate` / `advanced`), `pre`, `hint`, `title`, `body` and `sol`.
  - IDs continue the series (e.g. FT-13).
  The solutions index and its links are generated.
- **Lesson boxes:** use `<div class="box box--definition">` (or `theorem`, `proof`, `example`, `heads-up`, `intuition`, `advanced`, `try`) with a `<p class="box-label">`. Hints and solutions are `<details class="reveal">`.

## QA checklist (task §9)

- [x] All specified pages exist, have content, and are reachable from the menu and section indexes.
- [x] Each transform has theory, proofs, examples, applications, 12 exercises and full solutions; all minimum counts are met.
- [x] Conventions, ROCs, theorem hypotheses, normalisations and initial conditions are consistent across pages; key answers were checked with SymPy.
- [x] Inline and display math render on the served pages, with no stray LaTeX. Checked: fractions, matrices, cases, sums, integrals, complex exponents, aligned and tagged equations.
- [x] Tables, plots, exercise IDs, code and solution links are complete; code was executed.
- [x] Home page, menus, internal links, previous/next links and search work; there are no empty or duplicate pages.
- [x] 1440 / 768 / 375 px: no page-wide overflow (checked on all pages, Chromium only).
- [~] Keyboard, focus, headings, contrast, diagram descriptions and disclosure controls: contrast and structure were audited, keyboard behaviour was scripted, and no screen-reader pass was done.
- [x] Console errors, network errors and external links checked.
- [x] No secrets, paid services or changes outside `trasnsformation/`, and no claims of testing that was not done.

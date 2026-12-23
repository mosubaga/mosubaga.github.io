# Math for Finance

A static, multi-page site that introduces how calculus, linear algebra,
probability and statistics are used in finance. It is written for students from
high-school seniors to college juniors and seniors.

Open `index.html`, or serve the folder with any static server. GitHub Pages
works as is: every URL is relative and there is no build step.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | Home page: overview, how to use the site, and all topics by track |
| `log-normal-prices.html` … `black-scholes.html` | One page per file in `markdowns/` (12 topics) |
| `math-appendix.html` | Math refresher used across the site, with a Python cheat sheet |
| `css/style.css` | All styles (Sakura theme; mobile first, breakpoints at 48rem and 64rem) |
| `js/main.js` | Vanilla JS: mobile menu, contents list, copy buttons, KaTeX rendering |
| `favicon.svg` | Site icon |
| `markdowns/` | The source notes the pages were written from |

The HTML files are the source of truth. Edit them directly.

Every topic page uses the same sections: the big idea, the math, why it works,
where it shows up in finance, a Python example with its real output, practice
problems with hidden solutions, and key takeaways.

## Third-party files (CDN, pinned, with SRI)

Each file is loaded once per page from cdnjs, with an `integrity` hash,
`crossorigin="anonymous"` and `referrerpolicy="no-referrer"`. The hashes were
checked against the downloaded files.

| Library | Version | Files | License |
| --- | --- | --- | --- |
| Font Awesome Free | 7.3.1 | `css/fontawesome.min.css`, `css/solid.min.css` | Icons CC BY 4.0, fonts SIL OFL 1.1, code MIT ([license](https://fontawesome.com/license/free)) |
| KaTeX | 0.19.1 | `katex.min.css`, `katex.min.js`, `contrib/auto-render.min.js` | MIT |
| Prism | 1.30.0 | `components/prism-core.min.js`, `components/prism-python.min.js` | MIT |
| Noto Sans | Google Fonts | `@import` in `css/style.css` | SIL OFL 1.1 |

Only free Font Awesome icons (the `fa-solid` style) are used. KaTeX and Prism
load only on pages that need them (not on `index.html`).

If a CDN is unreachable, the pages still work. Math shows as raw TeX (for
example `\(\sigma\sqrt{T}\)`), code shows without colors, and icons are
decorative (`aria-hidden`), so no meaning is lost.

Math delimiters are `\( … \)` (inline) and `\[ … \]` (display). Dollar signs
are not math delimiters, because the text is full of prices.

## Python examples

Each topic and the appendix include a short Python script, and the output shown
under it was produced by running that exact code. The scripts use Python 3
with `numpy` (tested with numpy 2.5.5 and Python 3.14) and the standard
library's `statistics.NormalDist`. To run one, paste it into a file and run:

```bash
pip install numpy
python example.py
```

Simulations use fixed seeds, so the printed numbers are reproducible. In a few
places they differ from the worked problems in the last digit, because the code
uses exact normal quantiles where the problems use table values. The pages say
so where it happens.

## Accessibility

- Skip link, visible `:focus-visible` outlines, one `h1` per page and
  landmarks (`header`, `nav`, `main`, `footer`).
- The mobile menu button keeps `aria-expanded`, its `aria-label`
  (“Open navigation” / “Close navigation”) and its visible text in sync. It
  closes with Escape (focus returns to the button), an outside click, a link
  click, or resizing to desktop. Without JavaScript the full menu is shown.
- Touch targets are at least 44 × 44 px.
- Wide tables sit in labeled, keyboard-focusable scroll regions
  (`role="region"`, `aria-labelledby`, `tabindex="0"`), and long display math
  scrolls inside its own box.
- Text colors meet WCAG AA contrast (darker “ink” variants of the theme colors
  are used for text).
- Motion (smooth scrolling and transitions) is only enabled under
  `prefers-reduced-motion: no-preference`.
- Every page has a unique `<title>` and meta description, the viewport meta
  tag and the favicon.

## Testing

Tests were run against a local static server (`python3 -m http.server`) in a
Chromium-based browser pane.

| Check | Result |
| --- | --- |
| All internal links and `#anchors` resolve; no duplicate IDs; unique titles and descriptions; viewport meta and Font Awesome loaded exactly once on all 14 pages (script check) | Pass |
| No page-level horizontal overflow on all 14 pages at 320, 375, 390, 430, 768, 820, 844, 1024, 1280, 1366, 1440 and 1920 px wide | Pass |
| KaTeX renders on every page, with no `katex-error` and no unrendered TeX left | Pass |
| Prism highlights every Python block; one copy button per block | Pass |
| No console errors | Pass |
| Mobile menu: opens and closes, `aria-expanded` and label update, Escape and outside click close it | Pass |
| Contents list starts collapsed on mobile and stays open (sticky) on desktop | Pass |
| Show/Hide solution toggles and swaps its label | Pass |
| Touch targets ≥ 44 px at 375 px wide (home, topic page, appendix) | Pass |
| With JavaScript removed, the full menu is visible and the menu button is hidden | Pass |

### Not run

- **Playwright smoke tests:** not run. Playwright and its browsers are not
  installed on the machine the site was built on, and the task did not allow
  adding Node tooling to the project. The checks above were run by hand in a
  browser instead. To add them later, keep Playwright in a separate test folder
  (with its own `package.json`) outside the deployed files.
- **Screen readers** (VoiceOver, NVDA) and **real phones** were not tested;
  phone widths were emulated.
- **Clipboard:** the copy button was checked to exist and be labeled. Actual
  copying depends on browser permission and was not automated.
- **Firefox and Safari** were not tested; only a Chromium-based browser was.

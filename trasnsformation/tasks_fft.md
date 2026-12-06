# AI Agent Task: Build a Mathematical Transform Methods Website using HTML/CSS/Javascript

## 1. Mission

Build a complete, accessible, mathematically rigorous educational website using HTML/CSS/Javascript. The site shall teach Fourier, Laplace, and Z-transforms through theory, derivations, proofs, worked examples, practical applications, and exercises with solutions. Do not merely produce an implementation plan: implement the website and populate the pages.

**Suggested site title:** Mathematical Transform Methods  
**Tagline:** Theory, Proofs, Applications, and Problem Solving

### Terminology and scope

Interpret “Zeta transformation” as the **Z-transform** (also called the z transformation), used in discrete-time systems and difference equations. It is distinct from the Riemann zeta function. Include a short clarification on the Z-transform introduction; do not build a number theory curriculum. If the site owner explicitly intended the Riemann zeta function or another zeta transform, revise that scope before publishing that section.

### Audience

Undergraduate mathematics, physics, engineering, and computer science students who know single-variable calculus, basic linear algebra, and elementary differential equations. Introduce any additional complex analysis, probability, or signal-processing prerequisites as needed. Clearly mark advanced topics. Write in English, in a textbook-like but approachable style, with precise hypotheses and explanatory intuition.

## 2. Execution and safety rules

Working directory is under `/Users/nobuhikohayashi/Projects/mosubaga.github.io/trasnsformation` . All works are do be done here and no other directories should be touched.

1. Use style under `css` file. Please change the font if it will help users to Mullish. Please use free font awesome icons for better reading experience.
2. I have a sample site setup under http://localhost/wordpress. Please use the content in this site and migrate to the website.
3. For each concept, please create a diagram using p5.js to show these transformations using a diagram. You can put the javascript files in `js` folder.

## 3. Information architecture

Use hierarchical WordPress Pages and a clean navigation menu. The parent pages must themselves contain meaningful introductions and learning paths, not just lists of links. The following slugs are proposed; adjust only if required by existing permalink settings and document changes.

| Parent / section | Child pages (slug relative to parent) |
|---|---|
| Home (`/`) | Learning paths, transform comparison, featured examples |
| Foundations (`/foundations/`) | `complex-numbers`, `integration-and-convergence`, `linear-systems`, `complex-analysis` |
| Fourier (`/fourier/`) | `fourier-series`, `definition-and-inversion`, `properties-and-proofs`, `worked-examples`, `applications`, `dft-and-fft`, `advanced-topics`, `exercises` |
| Laplace (`/laplace/`) | `definition-and-convergence`, `properties-and-proofs`, `inverse-transform`, `worked-examples`, `applications`, `advanced-topics`, `exercises` |
| Z-transform (`/z-transform/`) | `definition-and-roc`, `properties-and-proofs`, `inverse-transform`, `worked-examples`, `applications`, `advanced-topics`, `exercises` |
| Transform Connections (`/connections/`) | `comparison`, `continuous-and-discrete`, `choosing-a-transform` |
| Reference (`/reference/`) | `transform-tables`, `notation`, `glossary`, `bibliography` |
| Exercises (`/exercises/`) | `mixed-problems`, `solutions` (solution index linking to individual solutions) |
| About (`/about/`) | Scope, prerequisites, methodology, content limitations |

Main navigation: Home, Foundations, Fourier, Laplace, Z-transform, Connections, Reference, Exercises. Use dropdowns or a section navigation panel so the main menu remains compact. Include About in the footer. Add search, breadcrumbs or equivalent hierarchy links, and previous/next lesson links. Set Home as the static front page if the installation permits it.

## 4. Mathematical conventions (mandatory)

Use LaTeX consistently and explain every convention on the notation page. Use angular frequency by default.

- Fourier: `F(ω) = ∫_{-∞}^{∞} f(t)e^{-iωt} dt`; inverse `f(t) = (1/2π)∫_{-∞}^{∞} F(ω)e^{iωt} dω`. Explain alternative frequency and unitary normalization conventions, including their factors.
- Fourier series (period T): `ω₀ = 2π/T`, `cₙ = (1/T)∫_T f(t)e^{-inω₀t}dt` over one period; `f(t) ~ Σ cₙe^{inω₀t}` with convergence qualifications. Explain real sine/cosine form.
- Laplace: unilateral `F(s)=∫₀^∞ f(t)e^{-st}dt`, `s=σ+iω`. Distinguish bilateral transform and its convergence strip. Specify the treatment of initial values and impulses at the origin; for ordinary functions use the right-hand initial value.
- Z-transform: bilateral `X(z)=Σ_{n=-∞}^{∞} x[n]z^{-n}`; unilateral `Σ_{n=0}^∞ x[n]z^{-n}`. Distinguish their shift rules and initial-condition terms. Use a consistent step sequence `u[n]=1` for `n≥0`, zero otherwise.
- DFT: `X[k]=Σ_{n=0}^{N-1}x[n]e^{-2πikn/N}`, inverse with `1/N` and positive exponent.
- Write regions of convergence (ROC), units, domains, and assumptions with every applicable formula. Do not confuse analytic continuation with convergence of the defining integral or series. Treat distributions separately from ordinary functions.

## 5. Required curriculum

### 5.1 Foundations

Cover Euler's formula, complex exponentials, magnitude/phase, complex plane, integration by parts, improper integrals, absolute versus conditional convergence, geometric series, orthogonality, inner products, convolution (continuous and discrete), impulse/step responses, LTI systems, causality, and BIBO stability. Introduce holomorphic functions, poles, residues, contours, and residue theorem for advanced inversion. Provide short worked examples and prerequisite checks. Distinguish classical functions and distributions when introducing the Dirac delta.

### 5.2 Fourier

| Topic | Minimum coverage |
|---|---|
| Fourier series | Orthogonality, coefficients, even/odd symmetry, complex form, convergence at jumps under appropriate hypotheses, Gibbs phenomenon, Parseval identity |
| Fourier transform | Motivation from Fourier series (clearly label heuristic limiting argument), definition, existence for L¹ functions, inversion under sufficient assumptions, frequency spectrum, magnitude and phase |
| Properties | Linearity, time/frequency shifts, scaling, reflection, conjugation, differentiation, convolution and multiplication, modulation, Parseval/Plancherel |
| Transform pairs | Rectangular pulse, Gaussian, two-sided exponential, sinc; delta and sinusoid in distributional sense |
| Applications | Heat equation, wave equation, filtering, audio spectrum, image processing, diffraction or introductory quantum momentum representation |
| Numerical methods | Sampling, Nyquist condition, aliasing, DFT, FFT concept and complexity, frequency bins, spectral leakage, windows, circular vs linear convolution |
| Advanced | L² extension, Schwartz space and tempered distributions, uncertainty principle with stated normalization, optional rigorous proof outline for inversion |

Required proofs: orthogonality and coefficient formula; shift, scaling and differentiation rules (with boundary assumptions); convolution theorem using Fubini under suitable integrability; Parseval for Fourier series and Fourier transform under a stated sufficient class. Provide an inversion proof for a suitable class (e.g., Schwartz functions using Gaussian regularization), or explicitly label any abbreviated argument as a proof sketch. Do not present the general L¹ inversion theorem without its additional hypotheses.

Worked examples must include deriving the Fourier series of a square wave, transforming `e^{-a|t|}` for `a>0`, a Gaussian transform with derivation, transforming a rectangular pulse, and solving the heat equation on the real line using a Gaussian initial profile.

### 5.3 Laplace

| Topic | Minimum coverage |
|---|---|
| Definition | Unilateral and bilateral forms, complex s-plane, piecewise continuity, exponential order as sufficient conditions, ROC |
| Properties | Linearity, shifts, scaling, derivatives, integrals, multiplication by t, convolution, initial/final value theorems with conditions |
| Inversion | Transform tables, partial fractions (distinct/repeated/complex poles), completing the square, shifting, convolution, Bromwich integral and residues as advanced material |
| Inputs | Heaviside step, piecewise functions, impulses with explicit distributional conventions |
| Applications | Initial-value ODEs, coupled ODEs, damped oscillator, RLC circuits, control transfer functions, stability and transient response |
| Advanced | Bilateral ROC and causality, pole-zero diagrams, transfer function versus response, optional PDE boundary-value example |

Required proofs: transform existence for a stated exponential-order bound; derivative rule via integration by parts; first/second shifting theorems; convolution theorem; initial/final value theorems under sufficient conditions (include a counterexample when the final value theorem fails). For rational causal transforms, explain the relevant pole conditions for final-value and stability claims; do not apply them blindly.

Worked examples must include `t^n`, exponential and trigonometric pairs; inversion of a rational function with repeated poles; a second-order nonhomogeneous ODE with initial conditions; a delayed step forcing; and an RLC circuit or damped oscillator with specified parameters and physically meaningful units.

### 5.4 Z-transform

| Topic | Minimum coverage |
|---|---|
| Definition | Bilateral/unilateral forms, sequences, geometric series, z-plane, ROC, finite/right-/left-/two-sided sequences |
| Properties | Linearity, shifts (both forms), scaling by exponentials, differentiation in z, convolution, initial/final value theorems with conditions |
| Inversion | Inspection, partial fractions, Laurent/power-series expansion, long division, contour integral with contour in ROC |
| Systems | Difference equations, transfer functions, impulse response, causality, BIBO stability, poles and zeros, DTFT relation |
| Applications | Digital filters (FIR/IIR), discrete-time control, recurrence relations, moving averages, sampled signals |
| Advanced | ROC ambiguity, unit-circle frequency response, mapping `z=e^{sT}` and limitations, optional probability generating function relationship `G(w)=X(1/w)` for probability-mass sequences |

Required proofs: geometric sequence transform with ROC; bilateral shift; unilateral shift including boundary terms; convolution theorem under absolute convergence; stability criterion for discrete-time LTI systems (`Σ|h[n]|<∞`), connecting it to unit-circle ROC. Derive inverse contour formula via Laurent coefficients for an appropriate annular ROC. Explain why a rational expression without its ROC does not uniquely specify a bilateral inverse. Show that the usual pole-inside-unit-circle criterion assumes a causal rational system after cancellation.

Worked examples must include `a^n u[n]`, left-sided sequences with the same rational expression but different ROC, inverse by partial fractions, a nonzero-initial-condition difference equation, a moving-average FIR filter, and a stable first-order IIR filter.

### 5.5 Connections and comparisons

Provide a comparative table with inputs, kernels, domains, inverse methods, convergence criteria, and typical applications. Explain:

- Bilateral Laplace evaluated at `s=iω` equals the Fourier transform when the defining integral converges appropriately; unilateral Laplace applies to the zero-extended causal function in the corresponding setting.
- Bilateral Z-transform evaluated at `z=e^{iΩ}` equals the DTFT when the unit circle is in the ROC (or discuss weaker convergence separately).
- For samples spaced by T, substituting `z=e^{sT}` into the sequence transform yields the transform of the corresponding weighted impulse train under convergence assumptions; it does not automatically give the Laplace transform of the original continuous signal.
- DFT samples the DTFT of a finite-length sequence (with the stated indexing convention). Explain sampling and reconstruction assumptions, and why DFT is not synonymous with the continuous Fourier transform.
- Continuous-time and discrete-time convolution, poles, stability and system response; when to choose each transform.

Include one comparative worked example: a decaying causal exponential, its Fourier and Laplace transforms, and the Z-transform of its sampled sequence. Explicitly compare their domains, spectra, and ROCs without equating continuous and sampled signals.

## 6. Lesson writing and exercise requirements

Every substantive lesson must have a clear title, learning objectives, prerequisites, motivating question, definitions, theorem statements with assumptions, explanations, relevant derivations/proofs, worked examples, common mistakes, summary, and links to related lessons and practice. Use a progressive sequence from simple to advanced. Do not pad pages with repetitive filler or leave placeholders.

For each of the three transform sections, produce at least 12 original exercises (4 introductory, 5 intermediate, 3 advanced) and at least 6 fully worked examples across its lessons, including the mandatory examples above. Add at least 12 mixed exercises across all three transforms, making at least 48 exercises overall. Include computational, conceptual, proof-based, and application problems. Label difficulty and prerequisites; give each exercise a stable identifier (e.g., FT-01, LT-01, ZT-01, MIX-01). Provide optional hints and complete step-by-step solutions for every exercise, separated from the question using accessible native Details blocks or linked solution sections. Test that hiding/showing solutions works without JavaScript where practical. Check every answer by independent calculation, substitution, inverse transformation, or a numerical check where appropriate.

For each proof, distinguish theorem, assumptions, proof, and conclusion. Explain why conditions are needed, such as convergence, boundary terms, Fubini/Tonelli, dominated convergence, and differentiation under an integral. Explicitly label proof sketches and heuristic arguments. Give counterexamples when an important rule fails without its assumptions. Do not silently interchange infinite sums, integrals, derivatives, and limits.

## 7. Reference material

Create searchable or clearly organized tables of at least 15 transform pairs per transform family, with functions/sequences, transforms, parameters, and ROC or applicable domain. Include separate property tables, notation glossary, and a guide for choosing inversion methods. Keep Fourier-series coefficients distinct from Fourier-transform pairs. Check normalization constants and unilateral/bilateral conventions throughout.

Create a bibliography of trustworthy textbooks and open educational resources, verified against their actual title, author, edition if stated, and URL if linked. Suggested starting points: MIT OpenCourseWare signals and systems, NIST Digital Library of Mathematical Functions, and standard university texts on Fourier analysis, differential equations, and signals and systems. Do not invent page numbers, links, or sources. Attribute adapted figures or material appropriately.

## 8. Visual design and WordPress implementation

Use a restrained academic visual style, with a light off-white background, dark readable text, navy or deep teal accents, subtle borders, and a comfortable reading width of approximately 720–850px for lesson prose. Use a responsive layout; a secondary section navigation sidebar may collapse on narrow screens. Prefer system fonts or locally available free fonts. Avoid heavy animations and decorative stock photos.

Home page: introductory hero, three equally prominent transform cards, prerequisite learning path, comparison table, selected worked examples, applications by discipline, and a clear practice link. Do not make the homepage a generic marketing landing page.

Create consistent reusable visual treatments for definitions, theorems, proofs, examples, warnings, exercises, and solutions. Use semantic heading order, visible focus indicators, sufficient contrast, keyboard-accessible menus and controls, and descriptive alternative text. Avoid relying on color alone. Ensure equations and tables remain readable on small screens, using contained horizontal scrolling where necessary rather than overflowing the entire page.

### Mathematics rendering

Use LaTeX to show equations Inspect existing math support before adding a dependency. Prefer a maintained free plugin if installation is permitted, or a properly enqueued renderer using an authorized theme/site integration; avoid relying on inline scripts that WordPress may strip. If no renderer can be installed, use an existing supported rendering route or report the blocker and keep mathematical source intact. Test inline math `\( ... \)` and display math `\[ ... \]` (configure supported delimiters consistently), fractions, matrices, aligned equations, sums, integrals, Greek letters, complex exponents, and equation labels. Verify the published front end, not just the editor preview. Do not expose raw LaTeX unintentionally.

### Diagrams and computational demonstrations

Use original, mathematically accurate plots or SVG diagrams with labeled axes, units where applicable, captions and alt text. At minimum illustrate Fourier square-wave approximation/Gibbs, rectangular pulse and sinc spectrum, Gaussian pair, Laplace pole/ROC and transient response, Z-plane poles/ROC, digital-filter impulse and frequency response, and sampling/aliasing. Generate plots from actual formulas or computed data; avoid AI-generated mathematical diagrams with unverifiable labels. Use SVG only if permitted safely; otherwise use PNG or WebP. Include real and imaginary parts or magnitude and phase as appropriate. Do not imply a single pole diagram uniquely determines the ROC.

Add reproducible Python examples using NumPy, SciPy, SymPy and Matplotlib where appropriate (FFT, numerical spectrum, ODE response, discrete filtering). Include imports, parameter values, expected interpretation, and setup instructions; use syntax-highlighted code blocks. Code should be copyable and executable locally, without requiring a Python backend on the WordPress host. Optional interactive demonstrations may use lightweight client-side JavaScript only when authorized and tested; static plots and explanations are required fallbacks. Do not make core lessons dependent on interactive scripts.


## 9. Acceptance criteria and QA checklist

- [ ] All specified parent and child pages exist, have meaningful original content and are reachable from navigation or section indexes.
- [ ] Each of Fourier, Laplace and Z-transform has theory, derivations/proofs, examples, applications, exercises and full solutions; all minimum counts are met.
- [ ] Formula conventions, ROC, theorem hypotheses, normalization factors and initial conditions are consistent across pages; worked answers are independently verified.
- [ ] Inline and display math render correctly on actual public/draft preview pages, including after saving and refreshing; no corrupted escapes or visible unrendered LaTeX except intentional source snippets.
- [ ] Transform tables, plots, exercise IDs, code examples and solution links are accurate and complete; numerical examples are tested when runtime access is available, otherwise marked untested.
- [ ] Home page, menus, internal links, previous/next links and search work. No unintended duplicate pages, empty lessons or broken assets.
- [ ] Test representative pages at desktop (1440px), tablet (768px), mobile (375px), and optionally smaller screens; no page-wide horizontal overflow, clipped navigation or unreadable equations.
- [ ] Keyboard navigation, focus, headings, contrast, diagram descriptions and disclosure controls are usable.
- [ ] Check browser console and network errors where browser access allows. Verify external links and bibliography metadata. Clear relevant caches only through authorized controls if needed.
- [ ] No secrets, unapproved paid services, unnecessary plugins, changes to unrelated content, or misleading claims of completed testing.

## 11. Final handoff to the site owner

Provide a concise implementation report containing:

- Actual site title, homepage URL, page inventory with URLs/status, and totals of lessons, worked examples, exercises, solutions, plots and code samples.
- Theme, plugins, math renderer, styling changes, navigation structure, and backup/export status.
- Mathematical validation performed, browser/mobile/accessibility checks performed, and their results. Distinguish tests actually executed from checks that could not be run.
- Any assumptions, deviations, incomplete topics, permissions/hosting limitations and remaining tasks, with actionable instructions.
- Instructions for adding a new lesson, equation, plot, exercise and solution in WordPress; explain any nonstandard blocks or renderer settings.

Do not mark the task complete merely because a homepage or outline exists. A complete result is a populated, navigable, validated educational site with the full curriculum and practice material described above. If that is not possible with available access, deliver the feasible work and identify precisely what remains.

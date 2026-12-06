# Diagrams, code samples and new/replacement page content.
import os, sys, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
PY = sys.executable  # run code samples with the interpreter running the build

def D(name, at, title, alt, caption):
    return dict(name=name, at=at, title=title, alt=alt, caption=caption)

DIAGRAMS = {
    '': [],
    'foundations': [D('eigen', 'suggested-order', 'Exponentials are eigenfunctions',
        'Plot of an input cosine and the steady-state output of a first-order low-pass filter: same frequency, smaller amplitude, shifted phase.',
        r"Input \(\cos\omega t\) (blue, dashed) and steady-state output (rose) of the LTI system with \(H(i\omega)=1/(1+i\omega\tau)\), \(\tau=1\) s. The output is the same sinusoid, multiplied by \(\lvert H\rvert\) and shifted by \(\arg H\) — the reason every transform on this site uses exponential kernels. Move the slider to see high frequencies attenuated.")],
    'foundations/complex-numbers': [D('phasor', 'eulers-formula', "Euler's formula in motion",
        'A point rotating on the unit circle at angular speed omega; its horizontal and vertical projections trace cosine and sine curves against time.',
        r"The point \(e^{i\omega t}\) moves round the unit circle; its real part (blue, dashed) traces \(\cos\omega t\) and its imaginary part (olive, dotted) traces \(\sin\omega t\). Negative \(\omega\) reverses the direction of rotation — negative frequencies are clockwise rotations.")],
    'foundations/integration-and-convergence': [D('geometric', 'the-geometric-series', 'Partial sums of a complex geometric series',
        'Left: the partial sums of the geometric series with complex ratio r, plotted as a path in the complex plane. Right: their moduli against N.',
        r"Partial sums \(S_N=\sum_{n=0}^{N}r^n\) for complex \(r=\lvert r\rvert e^{i\arg r}\). For \(\lvert r\rvert<1\) the path spirals into \(1/(1-r)\) (blue cross); for \(\lvert r\rvert\ge1\) it never settles. This disc \(\lvert r\rvert<1\) is the template for every Z-transform region of convergence.")],
    'foundations/linear-systems': [D('convolution', 'convolution', 'Discrete convolution: flip, shift, multiply, add',
        'Top: stem plot of x[k] and the flipped, shifted impulse response h[n-k]. Bottom: the output y[n] built up one sample at a time.',
        r"\(x=(1,2,1.5,0.5)\) and \(h[k]=0.7^k\) for \(0\le k\le8\). For each output index \(n\), flip \(h\), shift it to \(n\), multiply pointwise with \(x\) and add: \(y[n]=\sum_kx[k]h[n-k]\). Press Play to sweep \(n\), or set it with the slider.")],
    'foundations/complex-analysis': [D('residues', 'contours-and-the-residue-theorem', 'The residue theorem with a movable contour',
        'Complex plane with three poles at i, minus i and 2, and an adjustable circular contour; the enclosed poles are highlighted and the contour integral is printed.',
        r"For \(f(z)=\dfrac{1}{(z^2+1)(z-2)}\) (simple poles at \(\pm i\) and \(2\)), move and resize the positively oriented circle. The printed value \(2\pi i\sum\operatorname{Res}\) changes only when a pole crosses the contour. Enclosing all three poles gives \(0\): the residues sum to zero because \(f\) decays like \(z^{-3}\).")],

    'fourier': [D('epicycles', 'learning-path', 'Rotating phasors build a square wave',
        'Chained rotating vectors whose tip height traces an approximation to a square wave over time.',
        r"Each circle is one term \(\frac{4}{\pi n}e^{in t}\) (\(n\) odd) of the square-wave series; the imaginary part of the chained sum (rose trace) approaches the square wave (grey, dashed) as harmonics are added.")],
    'fourier/fourier-series': [D('gibbs', 'the-gibbs-phenomenon', 'Square-wave partial sums and the Gibbs phenomenon',
        'Square wave of amplitude one with a Fourier partial sum overshooting near the jumps; a zoomed panel shows the overshoot peak near 1.179.',
        r"\(S_N(t)=\frac4\pi\sum_{k\text{ odd}\le N}\frac{\sin kt}{k}\) for the \(\pm1\) square wave. As \(N\) grows the overshoot moves closer to the jump but its height tends to \(\frac2\pi\operatorname{Si}(\pi)\approx1.1790\) — about 9% of the jump of 2 — instead of disappearing. At the jump itself every \(S_N(0)=0\), the midpoint value.")],
    'fourier/definition-and-inversion': [D('rect-sinc', 'spectrum-magnitude-and-phase', 'Rectangular pulse and its spectrum',
        'Left: a rectangular pulse of half-width A. Right: its Fourier transform two sine of A omega over omega, with zeros at multiples of pi over A.',
        r"\(f=1\) on \(\lvert t\rvert<A\) and \(F(\omega)=\frac{2\sin A\omega}{\omega}\) (real, because \(f\) is real and even; \(F(0)=2A\)). Widening the pulse narrows the main lobe: zeros sit at \(\omega=k\pi/A\). The magnitude (dotted) decays only like \(1/\lvert\omega\rvert\), so \(F\notin L^1\) even though \(f\in L^1\).")],
    'fourier/properties-and-proofs': [D('gaussian', 'shifts-scaling-reflection-conjugation', 'Scaling: the Gaussian pair',
        'Left: a Gaussian in time with width sigma. Right: its transform, a Gaussian in frequency with width one over sigma.',
        r"\(e^{-t^2/(2\sigma^2)}\leftrightarrow\sigma\sqrt{2\pi}\,e^{-\sigma^2\omega^2/2}\): the scaling rule in action. Doubling the width in time halves it in frequency (dotted lines at \(\pm\sigma\) and \(\pm1/\sigma\)) while the area under \(F\) stays \(2\pi f(0)=2\pi\).")],
    'fourier/worked-examples': [
        D('gibbs', '<the-two-sided-exponential', 'The square-wave series',
          'Square wave and Fourier partial sum with adjustable number of harmonics.',
          r"The partial sums of the series derived above. Note \(S_N(0)=0\), the average of the one-sided limits \(\pm1\)."),
        D('two-sided-exp', 'the-two-sided-exponential', 'Two-sided exponential and its Lorentzian spectrum',
          'Left: exp of minus a absolute t. Right: its transform 2a over a squared plus omega squared.',
          r"\(e^{-a\lvert t\rvert}\leftrightarrow\frac{2a}{a^2+\omega^2}\) for \(a>0\). The corner at \(t=0\) makes the spectrum decay only like \(\omega^{-2}\); the half-height points are at \(\omega=\pm a\), and \(F(0)=2/a=\int f\,dt\).")],
    'fourier/applications': [D('heat', '1-the-heat-equation-in-general', 'Heat flow from a Gaussian initial profile',
        'Left: temperature profiles spreading and flattening over time. Right: the Fourier-domain damping factor exp of minus kappa omega squared t.',
        r"\(u_t=\kappa u_{xx}\) with \(u(x,0)=e^{-x^2/(2\sigma^2)}\), \(\sigma=0.5\) m. Exact solution \(u=\frac{\sigma}{s}e^{-x^2/(2s^2)}\), \(s^2=\sigma^2+2\kappa t\). In frequency each component is multiplied by \(e^{-\kappa\omega^2t}\): high spatial frequencies die first, so the profile smooths and spreads.")],
    'fourier/dft-and-fft': [
        D('aliasing', 'aliasing', 'Sampling and aliasing',
          'A cosine of adjustable frequency sampled at 10 hertz; when the frequency exceeds 5 hertz the samples coincide with a lower-frequency alias, drawn dashed.',
          r"Samples (rose) of \(\cos2\pi ft\) taken at \(f_s=10\) Hz. Above the Nyquist frequency \(f_s/2=5\) Hz the very same samples are produced by the alias \(f_a=\lvert f-kf_s\rvert\) (blue, dashed). After sampling, no algorithm can tell the two apart."),
        D('leakage', 'leakage-and-windows', 'Spectral leakage and windowing',
          'Stem plot of DFT magnitudes of a 32-point sampled cosine, with the underlying DTFT dashed; a window selector switches between rectangular and Hann.',
          r"\(N=32\) samples of \(\cos(2\pi k_0n/N)\). When \(k_0\) is an integer the DFT has a single nonzero bin (per sign of frequency); otherwise energy leaks into all bins, following the DTFT (dashed). The Hann window widens the main lobe but lowers distant side lobes.")],
    'fourier/advanced-topics': [D('uncertainty', 'the-uncertainty-principle', 'The uncertainty principle',
        'Normalised energy densities in time and frequency with shaded rms widths; their product is printed.',
        r"Shaded bands are \(\pm\Delta_t\) and \(\pm\Delta_\omega\) (rms widths of \(\lvert f\rvert^2\) and \(\lvert F\rvert^2\), normalised as on this page). For Gaussians \(\Delta_t\Delta_\omega=\tfrac12\) for every \(\sigma\); for \(e^{-\lvert t\rvert/\sigma}\) the product is \(1/\sqrt2\approx0.707\) (exercise FT-10).")],

    'laplace': [D('pole-response', 'learning-path', 'Where the poles are decides what happens',
        'An s-plane with a draggable complex-conjugate pole pair and the resulting impulse response e to the sigma t times cos omega t.',
        r"Drag the pole (or use the sliders). A pair \(\sigma\pm i\omega\) contributes \(e^{\sigma t}\cos\omega t\): the real part sets growth or decay, the imaginary part sets oscillation frequency. The shaded left half-plane is where causal systems are stable.")],
    'laplace/definition-and-convergence': [D('laplace-roc', 'regions-of-convergence', 'Exponential order and the region of convergence',
        'Left: a growing or decaying exponential and the size of the damped integrand. Right: the s-plane with the pole at a and the right half-plane ROC shaded.',
        r"For \(f(t)=e^{at}u(t)\), \(\lvert e^{-st}f(t)\rvert=e^{(a-\sigma)t}\). The integral converges exactly when \(\sigma=\operatorname{Re}s>a\) (olive), giving \(F(s)=\frac{1}{s-a}\) on the half-plane right of the pole. Move \(\sigma\) left of \(a\) and the integrand grows (rose).")],
    'laplace/properties-and-proofs': [D('s-shift', 'the-shifting-theorems', 'First shifting theorem',
        'Left: sin 2t and the damped version e to the minus a t sin 2t. Right: the poles at plus and minus 2i moved left by a.',
        r"\(\Lap[e^{-at}f(t)]=F(s+a)\): multiplying \(\sin2t\) by \(e^{-at}\) moves its poles from \(\pm2i\) to \(-a\pm2i\), and the ROC from \(\operatorname{Re}s>0\) to \(\operatorname{Re}s>-a\).")],
    'laplace/inverse-transform': [D('partial-fractions', 'repeated-poles', 'Partial fractions, term by term',
        'Plot of f of t equals minus e to the minus t plus 2 t e to the minus t plus e to the minus 2t, with its three partial-fraction components.',
        r"The worked example \(\frac{s+3}{(s+1)^2(s+2)}=-\frac1{s+1}+\frac2{(s+1)^2}+\frac1{s+2}\). Each term inverts to one curve; the double pole contributes the \(te^{-t}\) term. The sum starts at \(f(0)=0\), as the initial value theorem predicts.")],
    'laplace/worked-examples': [D('oscillator', 'a-damped-mass-spring-system', 'The damped mass–spring system',
        'Left: displacement against time for adjustable damping. Right: the two poles in the s-plane moving along a circle of radius omega n then splitting on the real axis.',
        r"\(m=0.5\) kg, \(k=10\) N/m, \(x(0)=0.1\) m released from rest; damping \(c\) adjustable (the example uses \(c=2\) N·s/m: poles \(-2\pm4i\)). The poles move on the circle \(\lvert s\rvert=\omega_n=\sqrt{20}\) rad/s until critical damping \(c=2\sqrt{mk}\approx4.47\) N·s/m, then split along the real axis. Dashed: the envelope.")],
    'laplace/applications': [D('rlc', 'a-series-rlc-circuit', 'Series RLC step response',
        'Left: capacitor voltage after a 5 volt step for adjustable resistance. Right: the poles of the transfer function in the s-plane.',
        r"\(L=10\) mH, \(C=1\ \mu\)F, \(V_0=5\) V. \(\omega_n=10^4\) rad/s and \(\zeta=\frac R2\sqrt{C/L}\); the lesson's \(R=100\ \Omega\) gives \(\zeta=0.5\) and 16.3% overshoot. \(R=200\ \Omega\) is critical damping.")],
    'laplace/advanced-topics': [D('bilateral-roc', 'bilateral-transforms-the-roc-decides-causality', 'One H(s), three ROCs',
        'Left: s-plane with poles at minus one and two and the selected region of convergence shaded. Right: the corresponding two-sided impulse response.',
        r"\(H(s)=\frac{1}{(s+1)(s-2)}=\frac{-1/3}{s+1}+\frac{1/3}{s-2}\). The same rational expression is the transform of a causal (unstable), a two-sided (stable) or an anti-causal (unstable) signal, depending on the ROC. Only the strip containing the imaginary axis gives an absolutely integrable \(h\). The pole diagram alone does not determine the ROC.")],

    'z-transform': [D('z-pole-response', 'learning-path', 'Poles in the z-plane and impulse responses',
        'A z-plane with a draggable conjugate pole pair and the stem plot of the resulting causal impulse response.',
        r"Causal \(h[n]=r^n\cos(\theta n)\) from poles \(re^{\pm i\theta}\). Radius \(r\) controls decay (inside the unit circle) or growth; angle \(\theta\) controls the oscillation in radians per sample.")],
    'z-transform/definition-and-roc': [D('z-roc', 'regions-of-convergence-the-four-shapes', 'Same formula, different ROC',
        'Left: stem plot of a right-sided or left-sided geometric sequence. Right: z-plane with the pole at a and the corresponding region of convergence shaded outside or inside the circle of radius a.',
        r"Both \(a^nu[n]\) and \(-a^nu[-n-1]\) have \(X(z)=\frac{z}{z-a}\); they differ only in the ROC (outside vs inside \(\lvert z\rvert=a\)). Absolute summability corresponds to the unit circle (dashed) lying in the ROC.")],
    'z-transform/properties-and-proofs': [D('z-scaling', 'scaling-differentiation-reversal', 'Scaling by rⁿ moves poles radially',
        'Left: a damped oscillating sequence and its version multiplied by r to the n. Right: the poles and the region of convergence scaling with r.',
        r"\(\Zt\{r^nx[n]\}=X(z/r)\): poles \(p\) move to \(rp\) and the ROC \(\lvert z\rvert>0.8\) becomes \(\lvert z\rvert>0.8r\). Pushing the poles past the unit circle turns a decaying sequence into a growing one.")],
    'z-transform/inverse-transform': [D('long-division', '3-power-series-and-long-division', 'Inversion by long division',
        'Stem plot of the first coefficients of the power series in z inverse, which match a decaying oscillating closed form.',
        r"\(X(z)=\frac{1+2z^{-1}}{1-z^{-1}+\frac12z^{-2}}\), \(\lvert z\rvert>1/\sqrt2\) (exercise ZT-06). Long division produces \(x[0],x[1],\dots\) one at a time via the recursion shown; they agree with the closed form from the complex poles \(\tfrac{1}{\sqrt2}e^{\pm i\pi/4}\).")],
    'z-transform/worked-examples': [
        D('fir-ma', 'a-moving-average-fir-filter', 'Moving-average filter: three views',
          'Impulse response stems, zeros equally spaced on the unit circle, and the magnitude response with nulls.',
          r"\(h[n]=\frac1M\) for \(0\le n<M\). Its zeros are the \(M\)-th roots of unity except \(z=1\), so \(\lvert H(e^{i\Omega})\rvert=\big\lvert\frac{\sin(M\Omega/2)}{M\sin(\Omega/2)}\big\rvert\) vanishes at \(\Omega=2\pi k/M\) (dotted)."),
        D('iir', 'a-stable-first-order-iir-filter', 'First-order IIR smoothing filter',
          'Impulse response stems, magnitude response, and a noisy step input with the filtered output.',
          r"\(y[n]=ay[n-1]+(1-a)x[n]\), pole at \(a\). Larger \(a\) means a longer memory, stronger smoothing and slower response. DC gain is always 1; the gain at \(\Omega=\pi\) is \(\frac{1-a}{1+a}\). (Noise is a fixed pseudo-random sequence so the figure is reproducible.)")],
    'z-transform/applications': [D('z-pole-response', 'systems-causality-and-stability', 'Stability from pole radius',
        'Draggable pole pair in the z-plane with the resulting impulse response.',
        r"A causal system is BIBO stable exactly when all its poles (after cancellation) are inside the unit circle — drag the pole across the circle to watch \(h[n]\) switch from decaying to growing.")],
    'z-transform/advanced-topics': [D('zmap', 'z-equals-e-st', 'The map z = e^{sT}',
        'Left: s-plane with a point and its copies shifted by multiples of 2 pi i over T. Right: the single image point in the z-plane.',
        r"With \(T=1\) s, \(s=\sigma+i\omega\) maps to \(z=e^{\sigma T}e^{i\omega T}\). The left half-plane goes inside the unit circle, but the map is not one-to-one: \(s\) and \(s\pm2\pi i/T\) (orange) land on the same \(z\). That is aliasing, seen in the \(s\)-plane.")],

    'connections': [D('family', 'the-family-tree', 'The transform family',
        'Diagram of six boxes: Fourier series, Fourier transform, Laplace transform, DTFT, Z-transform, DFT, connected by labelled arrows.',
        r"Solid arrows are exact restrictions or samplings valid under the stated convergence conditions; dashed arrows are heuristics or constructions (period \(\to\infty\), sampling, the impulse-train map \(z=e^{sT}\)) that change the object being transformed.")],
    'connections/comparison': [D('three-views', 'same-pole-three-languages', 'One decaying exponential, three transforms',
        'Four panels: the signal e to the minus a t and its samples; Fourier magnitude spectrum with the periodic spectrum of the samples; Laplace pole and ROC; Z-transform pole and ROC.',
        r"\(f(t)=e^{-at}u(t)\) and its samples \(x[n]=e^{-anT}\). Fourier: \(\frac{1}{a+i\omega}\). Laplace: \(\frac1{s+a}\), \(\operatorname{Re}s>-a\). Z: \(\frac{z}{z-e^{-aT}}\), \(\lvert z\rvert>e^{-aT}\). The sampled spectrum (dashed) is periodic with period \(2\pi/T\) — it approximates \(\lvert F\rvert\) only for \(\lvert\omega\rvert\ll\pi/T\). Continuous and sampled signals are different objects.")],
    'connections/continuous-and-discrete': [D('sampling-spectrum', 'sampling-impulse-trains-and', 'Spectrum of a sampled signal',
        'A triangular band-limited spectrum and its periodic replicas spaced by the sampling rate; overlapping replicas show aliasing.',
        r"Sampling with spacing \(T\) replaces \(F(\omega)\) by \(\sum_kF(\omega-k\omega_s)\) (times \(1/T\)), \(\omega_s=2\pi/T\). Here \(F\) is band-limited to \(\lvert\omega\rvert\le3\) rad/s: replicas stay separate iff \(\omega_s\ge6\) rad/s (Nyquist), otherwise they overlap and the original spectrum cannot be recovered.")],
    'connections/choosing-a-transform': [D('decision', 'start-with-two-questions', 'Choosing a transform: a flowchart',
        'Flowchart: decide continuous or discrete, then periodic, real-line spectrum, initial-value problem, recurrence, or finite data block, leading to Fourier series, Fourier transform, Laplace, Z-transform or DFT.',
        r"A first guess, not a law. The decision table below gives the reasons and the exceptions.")],
}

def run(file):
    try:
        out = subprocess.run([PY, '-I', os.path.join(HERE, 'code', file)], capture_output=True, text=True, timeout=120,
                             env=dict(os.environ, MPLBACKEND='Agg')).stdout
    except Exception as e:  # pragma: no cover
        raise SystemExit(f'code sample {file} failed: {e}')
    return out

def C(file, at, title, intro, after=''):
    return dict(file=file, at=at, title=title, intro=intro, after=after, output=run(file))

SETUP = ('<p>Run locally (no server needed): <code>python -m venv venv</code>, activate it, then '
         '<code>pip install numpy scipy sympy matplotlib</code> and <code>python FILE</code>. ')

CODE = {
    'fourier/worked-examples': [C('gaussian_check.py', '<the-rectangular-pulse', 'checking the Gaussian pair numerically',
        SETUP.replace('FILE', 'gaussian_check.py') + r'The script integrates \(\int e^{-t^2/2}e^{-i\omega t}dt\) by adaptive quadrature and compares with \(\sqrt{2\pi}e^{-\omega^2/2}\). The imaginary parts vanish because the Gaussian is even.</p>')],
    'fourier/applications': [C('heat_fft.py', '<2-the-wave-equation', 'the heat equation with the FFT',
        SETUP.replace('FILE', 'heat_fft.py') + r'The FFT on a long periodic grid approximates the transform on \(\R\): multiply by \(e^{-\kappa\omega^2t}\) and invert. With \(\kappa=0.5\) m²/s and \(\sigma=0.5\) m the numerical and exact solutions agree to rounding error, because the Gaussian is negligible at the ends of the grid.</p>')],
    'fourier/dft-and-fft': [C('dft_leakage.py', '<circular-vs-linear-convolution', 'bins, leakage and windows',
        SETUP.replace('FILE', 'dft_leakage.py') + r'A 125 Hz tone sits exactly on bin \(k=32\) (\(f_s/N=3.906\) Hz) and is measured exactly; the 300 Hz tone falls between bins 76 and 77 and leaks. Interpretation: \(\lvert X[k]\rvert=AN/2\) for an on-bin sinusoid of amplitude \(A\).</p>')],
    'laplace/worked-examples': [C('laplace_sympy.py', None, 'symbolic checks with SymPy',
        SETUP.replace('FILE', 'laplace_sympy.py') + r"""SymPy reproduces the repeated-pole inversion from the <a href="../inverse-transform/#repeated-poles">inverse-transform lesson</a> and solves \(y''+2y'+5y=5\) (exercise LT-09), then checks the answer by substituting back. SymPy writes \(f(t)\) in a factored form; expanding gives \(-e^{-t}+2te^{-t}+e^{-2t}\).</p>""")],
    'laplace/applications': [C('rlc_step.py', '<stability-and-poles', 'RLC step response with SciPy',
        SETUP.replace('FILE', 'rlc_step.py') + r'Simulates the lesson circuit for under-, critically and over-damped resistances and compares the measured overshoot with \(e^{-\zeta\pi/\sqrt{1-\zeta^2}}\).</p>')],
    'z-transform/applications': [C('digital_filters.py', '<recurrence-relations', 'FIR and IIR filters with SciPy',
        SETUP.replace('FILE', 'digital_filters.py') + r'<code>scipy.signal.lfilter(b, a, x)</code> runs the difference equation \(\sum a_ky[n-k]=\sum b_kx[n-k]\); <code>freqz</code> evaluates \(H(e^{i\Omega})\). The printed values match the formulas on the <a href="../worked-examples/">worked-examples page</a>.</p>')],
}

def HOME_HTML(u, icon):
    return rf'''
<section class="hero" aria-labelledby="hero-title">
<h1 id="hero-title">Mathematical Transform Methods</h1>
<p class="tagline">Theory, Proofs, Applications, and Problem Solving</p>
<p>Differential equations, convolutions, recurrences and noisy signals often become far simpler when viewed in another domain. A <strong>transform</strong> replaces a function by a new one in which the hard operation — differentiation, convolution, shifting — turns into multiplication. This site develops the three central transforms of applied mathematics with precise hypotheses, complete proofs (or clearly labelled sketches), worked examples, interactive diagrams and {48} exercises with full solutions.</p>
<p>Prerequisites: single-variable calculus, basic linear algebra and elementary ODEs. Everything else is built in <a href="{u('foundations')}">Foundations</a>.</p>
<div class="actions"><a class="btn btn--primary" href="{u('foundations')}">{icon('fa-play')}Start with Foundations</a><a class="btn btn--outline" href="{u('exercises')}">{icon('fa-pen-to-square')}Go to the exercises</a></div>
</section>

<h2 id="the-three-transforms">The three transforms</h2>
<div class="card-grid">
<div class="tcard tcard--fourier"><h3>{icon('fa-wave-square')} Fourier</h3><p>Decompose a signal into pure frequencies \(e^{{i\omega t}}\): \(F(\omega)=\int_{{-\infty}}^{{\infty}} f(t)e^{{-i\omega t}}\,dt\). Spectra, PDEs on the line, filtering, sampling and the FFT.</p><a class="more" href="{u('fourier')}">Fourier section {icon('fa-arrow-right')}</a></div>
<div class="tcard tcard--laplace"><h3>{icon('fa-chart-line')} Laplace</h3><p>Add damping to handle growth and initial conditions: \(F(s)=\int_0^\infty f(t)e^{{-st}}\,dt\), \(s=\sigma+i\omega\). ODEs, circuits, transfer functions and stability.</p><a class="more" href="{u('laplace')}">Laplace section {icon('fa-arrow-right')}</a></div>
<div class="tcard tcard--z"><h3>{icon('fa-braille')} Z-transform</h3><p>The same idea for sequences: \(X(z)=\sum_{{n}} x[n]z^{{-n}}\). Difference equations, digital filters, recurrences and sampled systems. (Not the Riemann zeta function.)</p><a class="more" href="{u('z-transform')}">Z-transform section {icon('fa-arrow-right')}</a></div>
</div>

<h2 id="learning-path">A prerequisite learning path</h2>
<ol class="path">
<li><div><strong><a href="{u('foundations')}">Foundations</a></strong> — complex exponentials, convergence, convolution and LTI systems; complex analysis for the advanced inversion formulas.</div></li>
<li><div><strong><a href="{u('fourier/fourier-series')}">Fourier series</a> → <a href="{u('fourier/definition-and-inversion')}">Fourier transform</a></strong> — the frequency viewpoint, then its properties, proofs and applications.</div></li>
<li><div><strong><a href="{u('laplace/definition-and-convergence')}">Laplace transform</a></strong> — exponential damping, regions of convergence, initial-value problems and stability.</div></li>
<li><div><strong><a href="{u('z-transform/definition-and-roc')}">Z-transform</a></strong> — the discrete-time counterpart, with digital filters and the DTFT.</div></li>
<li><div><strong><a href="{u('connections')}">Connections</a></strong> — exactly how the transforms relate, and <a href="{u('connections/choosing-a-transform')}">how to choose one</a>.</div></li>
</ol>
<p>Short on time? <em>ODEs and circuits:</em> Foundations → Laplace. <em>Digital signal processing:</em> Foundations → Z-transform → <a href="{u('fourier/dft-and-fft')}">DFT and FFT</a> → <a href="{u('connections/continuous-and-discrete')}">continuous vs discrete</a>. <em>Rigorous analysis:</em> each section ends with an <em>Advanced topics</em> page.</p>

<h2 id="the-three-transforms-at-a-glance">Comparison at a glance</h2>
<div class="table-wrap" tabindex="0" role="region" aria-label="Comparison of the three transforms"><table>
<thead><tr><th></th><th>Fourier</th><th>Laplace (unilateral)</th><th>Z (bilateral)</th></tr></thead>
<tbody>
<tr><td>Input</td><td>\(f(t)\), \(t\in\R\)</td><td>\(f(t)\), used for \(t\ge0\)</td><td>\(x[n]\), \(n\in\Z\)</td></tr>
<tr><td>Kernel</td><td>\(e^{{-i\omega t}}\)</td><td>\(e^{{-st}}\)</td><td>\(z^{{-n}}\)</td></tr>
<tr><td>Definition</td><td>\(\displaystyle\int_{{-\infty}}^{{\infty}} f(t)e^{{-i\omega t}}\,dt\)</td><td>\(\displaystyle\int_0^\infty f(t)e^{{-st}}\,dt\)</td><td>\(\displaystyle\sum_{{n=-\infty}}^{{\infty}}x[n]z^{{-n}}\)</td></tr>
<tr><td>Transform variable</td><td>\(\omega\in\R\) (rad/s)</td><td>\(s=\sigma+i\omega\in\C\)</td><td>\(z\in\C\)</td></tr>
<tr><td>Converges on</td><td>all \(\omega\) if \(f\in L^1\); otherwise in the \(L^2\) or distributional sense</td><td>a right half-plane \(\operatorname{{Re}}s>\sigma_c\)</td><td>an annulus \(r_1<\lvert z\rvert<r_2\)</td></tr>
<tr><td>Inverse</td><td>\(\frac1{{2\pi}}\int F(\omega)e^{{i\omega t}}d\omega\)</td><td>tables, partial fractions, Bromwich integral</td><td>partial fractions, power series, contour integral</td></tr>
<tr><td>Typical uses</td><td>spectra, PDEs, filtering, imaging</td><td>initial-value ODEs, circuits, control</td><td>recurrences, digital filters, sampled control</td></tr>
</tbody></table></div>
<p>The <a href="{u('connections/comparison')}">full comparison</a> states exactly when one transform restricts to another (for example, Laplace at \(s=i\omega\) is Fourier only when the imaginary axis lies in the region of convergence).</p>

<h2 id="featured-examples">Selected worked examples</h2>
<div class="card-grid">
<div class="tcard"><h3>{icon('fa-water')} The square wave and Gibbs</h3><p>Why do Fourier partial sums overshoot by about 9% of the jump, no matter how many terms you take?</p><a class="more" href="{u('fourier/worked-examples')}#square-wave-fourier-series">Derivation {icon('fa-arrow-right')}</a></div>
<div class="tcard"><h3>{icon('fa-bell')} Gaussians stay Gaussian</h3><p>\(e^{{-t^2/2}}\leftrightarrow\sqrt{{2\pi}}\,e^{{-\omega^2/2}}\) — and that single fact solves the heat equation on the line.</p><a class="more" href="{u('fourier/worked-examples')}#the-gaussian">Derivation {icon('fa-arrow-right')}</a></div>
<div class="tcard"><h3>{icon('fa-weight-hanging')} A damped spring</h3><p>Mass 0.5 kg, spring 10 N/m, damper 2 N·s/m: the ODE becomes algebra, with poles \(-2\pm4i\).</p><a class="more" href="{u('laplace/worked-examples')}#a-damped-mass-spring-system">Worked with units {icon('fa-arrow-right')}</a></div>
<div class="tcard"><h3>{icon('fa-bullseye')} Same formula, different signal</h3><p>\(\dfrac{{z}}{{z-a}}\) is a right-sided <em>or</em> a left-sided sequence. The ROC decides.</p><a class="more" href="{u('z-transform/worked-examples')}#same-formula-different-roc">See why {icon('fa-arrow-right')}</a></div>
</div>

<h2 id="applications-by-discipline">Applications by discipline</h2>
<div class="table-wrap" tabindex="0" role="region" aria-label="Applications by discipline"><table>
<thead><tr><th>Discipline</th><th>Typical problem</th><th>Where on this site</th></tr></thead>
<tbody>
<tr><td>{icon('fa-atom')} Physics</td><td>heat and wave equations, diffraction, position/momentum in quantum mechanics</td><td><a href="{u('fourier/applications')}">Fourier applications</a>, <a href="{u('fourier/advanced-topics')}#the-uncertainty-principle">uncertainty principle</a></td></tr>
<tr><td>{icon('fa-bolt')} Electrical engineering</td><td>RLC circuits, transfer functions, filters, stability</td><td><a href="{u('laplace/applications')}">Laplace applications</a>, <a href="{u('z-transform/applications')}">digital filters</a></td></tr>
<tr><td>{icon('fa-gears')} Mechanical &amp; control engineering</td><td>damped oscillators, feedback, step response, pole placement</td><td><a href="{u('laplace/worked-examples')}">Laplace worked examples</a>, <a href="{u('laplace/advanced-topics')}">pole–zero diagrams</a></td></tr>
<tr><td>{icon('fa-laptop-code')} Computer science &amp; DSP</td><td>FFT, sampling, audio and image processing, recurrences</td><td><a href="{u('fourier/dft-and-fft')}">DFT and FFT</a>, <a href="{u('z-transform/worked-examples')}">Z worked examples</a></td></tr>
<tr><td>{icon('fa-square-root-variable')} Mathematics</td><td>convergence, inversion theorems, distributions, generating functions</td><td><a href="{u('fourier/advanced-topics')}">Fourier advanced topics</a>, <a href="{u('z-transform/advanced-topics')}#probability-generating-functions">generating functions</a></td></tr>
</tbody></table></div>

<h2 id="practice">Practice</h2>
<p>There are <strong>48 exercises</strong> — 12 each for Fourier, Laplace and Z, and 12 mixed problems — each with an identifier (FT-01, LT-01, ZT-01, MIX-01, …), a difficulty label, prerequisites, an optional hint and a complete solution. Start at the <a href="{u('exercises')}">exercise overview</a> or jump to the <a href="{u('exercises/solutions')}">solutions index</a>.</p>

<h2 id="how-the-pages-are-organised">How the lessons are organised</h2>
<p>Each lesson opens with a motivating question, learning objectives and prerequisites, and closes with common mistakes, a summary and links to related lessons and practice. Inside, coloured boxes mark the role of each piece:</p>
<div class="box box--definition"><p class="box-label">{icon('fa-book')} <strong>Definition</strong></p><p>Precise statements of the objects we use.</p></div>
<div class="box box--theorem"><p class="box-label">{icon('fa-landmark')} <strong>Theorem</strong></p><p>Results with every hypothesis stated; the matching <strong>Proof</strong> box follows (labelled “sketch” when abbreviated).</p></div>
<div class="box box--intuition"><p class="box-label">{icon('fa-lightbulb')} <strong>Intuition</strong></p><p>The picture behind the formulas — helpful, not rigorous.</p></div>
<div class="box box--heads-up"><p class="box-label">{icon('fa-triangle-exclamation')} <strong>Heads up</strong></p><p>Common traps, usually a forgotten hypothesis.</p></div>
<div class="box box--advanced"><p class="box-label">{icon('fa-graduation-cap')} <strong>Advanced</strong></p><p>Optional depth; safe to skip on a first reading.</p></div>
<p>Conventions (where the \(2\pi\) goes, which step function, how ROCs are written) are collected on the <a href="{u('reference/notation')}">notation page</a>, and formula sheets are in the <a href="{u('reference/transform-tables')}">transform tables</a>.</p>
'''.replace('{48}', '48')

DIAGRAMS[''] = [D('three-views', 'how-the-pages-are-organised', 'One signal, three transforms',
    'Four panels: a decaying exponential and its samples, its Fourier magnitude, its Laplace pole and ROC, and the Z-transform pole and ROC of its samples.',
    r"Drag the sliders: the decay rate \(a\) moves the Laplace pole \(-a\) and the Z pole \(e^{-aT}\) together; the sample spacing \(T\) changes only the discrete picture. Explained on the <a href='connections/comparison/'>comparison page</a>.")]
DIAGRAMS[''][0]['at'] = '<featured-examples'

EXTRA_HTML = {}

BIB_EXTRA = r'''<h2 id="open-educational-resources">Open educational resources</h2>
<ul>
<li><strong>MIT OpenCourseWare</strong>, <em>6.003 Signals and Systems</em>, Fall 2011. <a href="https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/">ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011</a> — Lecture notes, videos and problem sets on continuous and discrete LTI systems, Fourier, Laplace and Z.</li>
<li><strong>MIT OpenCourseWare</strong>, <em>18.03SC Differential Equations</em>, Fall 2011. <a href="https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/">ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011</a> — Includes units on Fourier series and the Laplace transform.</li>
<li><strong>NIST Digital Library of Mathematical Functions</strong>, §1.14 “Integral Transforms”. <a href="https://dlmf.nist.gov/1.14">dlmf.nist.gov/1.14</a> — Authoritative definitions and properties (note its Fourier normalisation differs from ours; convert with the <a href="../notation/">notation page</a>).</li>
<li><strong>J. O. Smith III</strong>, <em>Mathematics of the Discrete Fourier Transform (DFT), with Audio Applications</em>, 2nd ed., W3K Publishing; online at <a href="https://ccrma.stanford.edu/~jos/mdft/">ccrma.stanford.edu/~jos/mdft</a> — A free, careful treatment of the DFT, windows and spectral leakage.</li>
</ul>
<h2 id="software">Software used in the examples</h2>
<ul>
<li>NumPy, SciPy (<code>scipy.signal</code>, <code>scipy.integrate</code>), SymPy and Matplotlib — the Python examples; see <a href="https://numpy.org/">numpy.org</a>, <a href="https://scipy.org/">scipy.org</a>, <a href="https://www.sympy.org/">sympy.org</a>, <a href="https://matplotlib.org/">matplotlib.org</a>.</li>
<li>KaTeX (mathematics rendering), p5.js (diagrams) and Font Awesome Free (icons).</li>
</ul>
<h2 id="figure-attribution">Figures</h2>
<p>All diagrams on this site are original and are computed in the browser from the formulas stated in their captions (source: <code>js/diagrams.js</code>). No figures were adapted from the works listed here.</p>
'''

def ABOUT_TECH(u):
    return rf'''<p>The site is a static HTML/CSS/JavaScript site (no server-side code). The content was migrated from the course's WordPress draft and extended with lesson scaffolding (objectives, prerequisites, summaries), 13 additional exercises, Python examples and interactive diagrams.</p>
<ul>
<li><strong>Styling:</strong> <code>css/style.css</code> (the Sakura palette, with the Mulish font) and <code>css/site.css</code> (layout and components).</li>
<li><strong>Mathematics:</strong> KaTeX 0.16 with delimiters <code class="no-math">\( … \)</code> (inline) and <code class="no-math">\[ … \]</code> (display), plus the macros \(\R\), \(\C\), \(\Z\), \(\F\), \(\Lap\), \(\Zt\). Configuration: <code>js/site.js</code>.</li>
<li><strong>Diagrams:</strong> p5.js 1.9 in instance mode, <code>js/diagrams.js</code>. Each figure has a caption and a text description; controls are native, keyboard-accessible inputs. Animations pause off-screen and start paused when “reduce motion” is set.</li>
<li><strong>Hints and solutions</strong> use native <code>&lt;details&gt;</code> elements, so they work without JavaScript.</li>
<li><strong>Search:</strong> a client-side index (<code>js/search-index.js</code>) used by the <a href="{u('search')}">search page</a>.</li>
<li><strong>Libraries</strong> (KaTeX, p5.js, Font Awesome Free, highlight.js) load from cdnjs; fonts from Google Fonts. No trackers or analytics.</li>
</ul>'''

# Small edits applied to migrated WordPress HTML before cleaning: key -> [(old, new)].
# The build fails if an `old` string is not found, so stale fixes are noticed.
CONTENT_FIXES = {
    'fourier/properties-and-proofs': [(
        r'''\[\int f(t)\overline{g(t)}\,dt=\int f(t)\frac1{2\pi}\int\overline{G(\omega)}e^{-i\omega t}d\omega\,dt=\frac1{2\pi}\int\overline{G(\omega)}\Big(\int f(t)e^{-i\omega t}dt\Big)d\omega=\frac1{2\pi}\int F\overline G,\]
with Fubini justified by''',
        r'''\[\begin{aligned}\int f(t)\overline{g(t)}\,dt &amp;=\int f(t)\,\frac1{2\pi}\int\overline{G(\omega)}e^{-i\omega t}\,d\omega\,dt\\ &amp;=\frac1{2\pi}\int\overline{G(\omega)}\Big(\int f(t)e^{-i\omega t}\,dt\Big)d\omega\\ &amp;=\frac1{2\pi}\int F(\omega)\overline{G(\omega)}\,d\omega,\end{aligned}\tag{P}\]
where swapping the order of integration in the second line of (P) is justified by Fubini, since'''),
    ],
}

# Exercise annotations and new exercises.
# Existing problems are referenced by their WordPress anchor id (fx-1 …); new ones carry full HTML.
# Fields: id (new stable id), src (old anchor or None), level (intro|intermediate|advanced), kind, pre (page keys),
#         hint (HTML), and for new problems: title, body, sol (HTML).

FOURIER = [
    # introductory
    dict(id='FT-01', src='fx-3', level='intro', kind='Computational', pre=['fourier/properties-and-proofs'],
         hint=r"Write \(\cos5t=\tfrac12(e^{5it}+e^{-5it})\) and use the frequency-shift (modulation) rule with the Gaussian pair \(e^{-t^2}\leftrightarrow\sqrt\pi\,e^{-\omega^2/4}\)."),
    dict(id='FT-02', src='fx-4', level='intro', kind='Computational', pre=['fourier/properties-and-proofs'],
         hint=r"(a) The integrand is \(t\,e^{-(a+i\omega)t}\) on \(t\ge0\); integrate by parts or use \(\int_0^\infty t^ne^{-st}dt=n!/s^{n+1}\) for \(\operatorname{Re}s>0\). (b) \(\F[t\,g(t)]=i\,G'(\omega)\)."),
    dict(id='FT-03', src='fx-6', level='intro', kind='Verification', pre=['fourier/worked-examples'],
         hint=r"Treat \(s\) as a function of \(t\) with \(\frac{ds}{dt}=\frac{\kappa}{s}\), and compute \(u_x\), \(u_{xx}\), \(u_t\) as multiples of \(u\)."),
    dict(id='FT-04', src='fx-7', level='intro', kind='Application', pre=['fourier/dft-and-fft'],
         hint=r"Subtract the multiple of \(f_s\) that brings each frequency into \([-f_s/2,f_s/2]\), then take the absolute value."),
    # intermediate
    dict(id='FT-05', src='fx-1', level='intermediate', kind='Computational', pre=['fourier/fourier-series'],
         hint=r"\(f\) is even, so \(b_n=0\). Integrate \(t\cos nt\) by parts, then evaluate the series at \(t=0\), where it converges because \(f\) is continuous."),
    dict(id='FT-06', src='fx-2', level='intermediate', kind='Conceptual', pre=['fourier/fourier-series', 'fourier/worked-examples'],
         hint=r"Compare with the square-wave series. When is the Fourier coefficient of \(f'\) equal to \(in\omega_0c_n\)? (Look at Step 1 of the Parseval proof.)",
         fix=[('Problem 1', 'FT-05')]),
    dict(id='FT-07', src='fx-5', level='intermediate', kind='Computational', pre=['fourier/properties-and-proofs'],
         hint=r"Transform both factors, multiply, and recognise the product as a constant times the transform of another Gaussian."),
    dict(id='FT-08', src=None, level='intermediate', kind='Computational', pre=['fourier/properties-and-proofs', 'fourier/worked-examples'],
         title='The triangular pulse',
         body=r"<p>Let \(\Lambda(t)=1-\lvert t\rvert\) for \(\lvert t\rvert\le1\) and \(\Lambda(t)=0\) otherwise. Show that \(\Lambda=r*r\), where \(r(t)=1\) for \(\lvert t\rvert<\tfrac12\) and \(0\) otherwise, and use the convolution theorem to find \(\F\Lambda\). Check your answer at \(\omega=0\).</p>",
         hint=r"\((r*r)(t)=\int r(\tau)r(t-\tau)\,d\tau\) is the length of the overlap of two unit intervals. The pulse of half-width \(A\) has transform \(\frac{2\sin A\omega}{\omega}\).",
         sol=r"""<p><strong>Step 1 (convolution).</strong> \(r(\tau)r(t-\tau)=1\) exactly when \(\tau\in(-\tfrac12,\tfrac12)\cap(t-\tfrac12,t+\tfrac12)\). For \(\lvert t\rvert\le1\) this intersection has length \(1-\lvert t\rvert\); for \(\lvert t\rvert>1\) it is empty. So \(r*r=\Lambda\).</p>
<p><strong>Step 2 (transform).</strong> With \(A=\tfrac12\), \(\F r(\omega)=\dfrac{2\sin(\omega/2)}{\omega}\) (and \(1\) at \(\omega=0\)). Since \(r\in L^1\), the convolution theorem applies:
\[\F\Lambda(\omega)=\Big(\frac{2\sin(\omega/2)}{\omega}\Big)^2=\frac{4\sin^2(\omega/2)}{\omega^2}\quad(\omega\ne0),\qquad \F\Lambda(0)=1.\]</p>
<p><strong>Check.</strong> \(\F\Lambda(0)=\int\Lambda\,dt=\) area of a triangle with base 2 and height 1 \(=1\) ✓. Also \(\F\Lambda\ge0\) and decays like \(\omega^{-2}\): one order faster than the sinc, because \(\Lambda\) is continuous while \(r\) jumps.</p>"""),
    dict(id='FT-09', src=None, level='intermediate', kind='Application of a theorem', pre=['fourier/properties-and-proofs'],
         title='An integral by Plancherel',
         body=r"<p>Use Plancherel's theorem and the transform of the rectangular pulse to evaluate \(\displaystyle\int_{-\infty}^{\infty}\frac{\sin^2\omega}{\omega^2}\,d\omega\).</p>",
         hint=r"Take the pulse of half-width \(A=1\): \(f=1\) on \(\lvert t\rvert<1\), \(F(\omega)=\frac{2\sin\omega}{\omega}\). Plancherel: \(\int\lvert F\rvert^2d\omega=2\pi\int\lvert f\rvert^2dt\).",
         sol=r"""<p>Let \(f(t)=1\) for \(\lvert t\rvert<1\), else \(0\). Then \(f\in L^1\cap L^2\) and \(F(\omega)=\frac{2\sin\omega}{\omega}\). Plancherel (valid on \(L^1\cap L^2\)) gives
\[\int_{-\infty}^{\infty}\frac{4\sin^2\omega}{\omega^2}\,d\omega=2\pi\int_{-1}^{1}1\,dt=4\pi,\]
so \(\displaystyle\int_{-\infty}^{\infty}\frac{\sin^2\omega}{\omega^2}\,d\omega=\pi\).</p>
<p><strong>Check.</strong> Integrating by parts, \(\int\frac{\sin^2\omega}{\omega^2}d\omega=\int\frac{\sin2\omega}{\omega}d\omega=\pi\), using the Dirichlet integral \(\int_{-\infty}^{\infty}\frac{\sin x}{x}dx=\pi\) ✓. (A numerical quadrature gives 3.1416.)</p>"""),
    # advanced
    dict(id='FT-10', src='fx-8', level='advanced', kind='Computational / theory', pre=['fourier/advanced-topics'],
         hint=r"Normalise first (\(\int\lvert f\rvert^2=1\)). For the frequency spread use \(\frac1{2\pi}\int\omega^2\lvert F\rvert^2d\omega=\int\lvert f'\rvert^2dt\), valid because \(f\) is absolutely continuous with \(f'\in L^2\)."),
    dict(id='FT-11', src='fx-9', level='advanced', kind='Computational', pre=['fourier/dft-and-fft'],
         hint=r"Write the cosine as two exponentials and use \(\sum_{n=0}^{N-1}e^{2\pi i(m-k)n/N}=N\) if \(k\equiv m\pmod N\), else \(0\)."),
    dict(id='FT-12', src=None, level='advanced', kind='Proof', pre=['fourier/definition-and-inversion', 'foundations/integration-and-convergence'],
         title='Riemann–Lebesgue by approximation',
         body=r"<p>(a) Show directly that if \(f=\mathbf 1_{[a,b]}\) then \(F(\omega)\to0\) as \(\lvert\omega\rvert\to\infty\). (b) Deduce the same for step functions (finite linear combinations of such indicators). (c) Using the fact that step functions are dense in \(L^1(\R)\), prove the Riemann–Lebesgue lemma: \(F(\omega)\to0\) for every \(f\in L^1(\R)\).</p>",
         hint=r"For (c), given \(\varepsilon>0\) pick a step function \(g\) with \(\lVert f-g\rVert_1<\varepsilon\), and note \(\lvert F(\omega)-G(\omega)\rvert\le\lVert f-g\rVert_1\) for every \(\omega\).",
         sol=r"""<p><strong>(a)</strong> For \(\omega\ne0\), \(F(\omega)=\int_a^be^{-i\omega t}dt=\dfrac{e^{-i\omega a}-e^{-i\omega b}}{i\omega}\), so \(\lvert F(\omega)\rvert\le\dfrac{2}{\lvert\omega\rvert}\to0\).</p>
<p><strong>(b)</strong> The transform is linear, so for \(g=\sum_{j=1}^m\alpha_j\mathbf 1_{[a_j,b_j]}\) we get \(\lvert G(\omega)\rvert\le\frac{2}{\lvert\omega\rvert}\sum_j\lvert\alpha_j\rvert\to0\).</p>
<p><strong>(c)</strong> <em>Assumption used:</em> step functions are dense in \(L^1(\R)\) (a standard fact from measure theory). Let \(f\in L^1\) and \(\varepsilon>0\). Choose a step function \(g\) with \(\lVert f-g\rVert_1<\varepsilon\). For every \(\omega\),
\[\lvert F(\omega)-G(\omega)\rvert=\Big\lvert\int(f-g)(t)e^{-i\omega t}dt\Big\rvert\le\int\lvert f-g\rvert\,dt<\varepsilon,\]
because \(\lvert e^{-i\omega t}\rvert=1\). By (b) there is \(W\) with \(\lvert G(\omega)\rvert<\varepsilon\) for \(\lvert\omega\rvert>W\). Then \(\lvert F(\omega)\rvert\le\lvert F-G\rvert+\lvert G\rvert<2\varepsilon\) for \(\lvert\omega\rvert>W\). Since \(\varepsilon\) was arbitrary, \(F(\omega)\to0\). ∎</p>
<p><strong>Conclusion and caution.</strong> The decay can be arbitrarily slow: Riemann–Lebesgue gives no rate. Rates come from smoothness (each integrable derivative buys a factor \(1/\lvert\omega\rvert\)), as the pulse (\(\sim1/\omega\)) and triangle (\(\sim1/\omega^2\), FT-08) illustrate.</p>"""),
]

LAPLACE = [
    dict(id='LT-01', src='lx-1', level='intro', kind='Computational', pre=['laplace/definition-and-convergence'],
         hint=r"Use linearity and the basic pairs \(\Lap[1]=\frac1s\), \(\Lap[t]=\frac1{s^2}\), \(\Lap[e^{at}]=\frac1{s-a}\). For (b) use \(\sin^2t=\frac{1-\cos2t}{2}\). For (c) integrate only over \([0,2)\)."),
    dict(id='LT-02', src='lx-2', level='intro', kind='Computational', pre=['laplace/inverse-transform'],
         hint=r"(a) Factor the denominator and use cover-up. (b) Split \(\frac1{s^2(s^2+1)}=\frac1{s^2}-\frac1{s^2+1}\). (c) Complete the square. (d) Invert without \(e^{-3s}\) first, then delay."),
    dict(id='LT-03', src='lx-5', level='intro', kind='Conceptual', pre=['laplace/properties-and-proofs'],
         hint=r"The final value theorem applies to a rational \(F\) only if every pole of \(sF(s)\) lies in \(\operatorname{Re}s<0\)."),
    dict(id='LT-04', src='lx-7', level='intro', kind='Application', pre=['laplace/applications'],
         hint=r"Kirchhoff: \(Lq''+q/C=0\). Transform with \(q(0)=q_0\), \(q'(0)=0\). Remember \(\omega_0=1/\sqrt{LC}\) and \(f=\omega_0/2\pi\)."),
    dict(id='LT-05', src='lx-3', level='intermediate', kind='Computational', pre=['laplace/inverse-transform', 'laplace/worked-examples'],
         hint=r"You will get \(Y=\frac{2}{(s^2+4)^2}\): a double pole on the imaginary axis. Use the pair \(\frac{2\omega^3}{(s^2+\omega^2)^2}\leftrightarrow\sin\omega t-\omega t\cos\omega t\)."),
    dict(id='LT-06', src='lx-4', level='intermediate', kind='Computational', pre=['laplace/properties-and-proofs'],
         hint=r"Write \(f=u(t)-u(t-1)\), so \(F=\frac{1-e^{-s}}{s}\). Invert \(\frac{1}{s(s+1)}\) once and use the second shifting theorem."),
    dict(id='LT-07', src='lx-6', level='intermediate', kind='Computational', pre=['laplace/properties-and-proofs'],
         hint=r"The integral is the convolution \((\sin*y)(t)\); its transform is \(\frac{1}{s^2+1}Y(s)\)."),
    dict(id='LT-08', src=None, level='intermediate', kind='Computational', pre=['laplace/inverse-transform'],
         title='A repeated pole in the right half-plane',
         body=r"<p>Find \(f(t)=\Lap^{-1}\Big[\dfrac{2s+1}{(s-1)^2(s+2)}\Big]\) (ROC \(\operatorname{Re}s>1\)). Check \(f(0)\) and \(f'(0)\) with the initial value theorem, and describe the behaviour as \(t\to\infty\). Does the final value theorem apply?</p>",
         hint=r"Write \(\frac{A}{s-1}+\frac{B}{(s-1)^2}+\frac{C}{s+2}\). Cover-up gives \(B\) and \(C\); the numerator has no \(s^2\) term, so \(A+C=0\).",
         sol=r"""<p>\(\dfrac{2s+1}{(s-1)^2(s+2)}=\dfrac{A}{s-1}+\dfrac{B}{(s-1)^2}+\dfrac{C}{s+2}\).</p>
<ul><li>\(B\): multiply by \((s-1)^2\) and set \(s=1\): \(B=\frac{3}{3}=1\).</li>
<li>\(C\): multiply by \(s+2\) and set \(s=-2\): \(C=\frac{-3}{9}=-\frac13\).</li>
<li>\(A\): comparing \(s^2\) coefficients in \(A(s-1)(s+2)+B(s+2)+C(s-1)^2=2s+1\) gives \(A+C=0\), so \(A=\frac13\). Check at \(s=0\): \(-A+B+\frac C2=-\frac13+1-\frac16=\frac12=F(0)\) ✓.</li></ul>
<p>Hence \(f(t)=\tfrac13e^{t}+te^{t}-\tfrac13e^{-2t}\) for \(t\ge0\).</p>
<p><strong>Checks.</strong> \(f(0)=\frac13-\frac13=0\) and \(\lim_{s\to\infty}sF(s)=0\) ✓. \(f'(t)=\frac43e^t+te^t+\frac23e^{-2t}\), so \(f'(0)=2\), and \(\lim_{s\to\infty}s\big(sF(s)-f(0)\big)=\lim\frac{s^2(2s+1)}{(s-1)^2(s+2)}=2\) ✓.</p>
<p><strong>Long-time behaviour.</strong> The double pole at \(s=1\) produces \(te^{t}\), which grows without bound. The final value theorem does <em>not</em> apply (\(sF\) has a pole in the right half-plane); blindly computing \(\lim_{s\to0}sF(s)=0\) would give a meaningless "final value" of 0.</p>"""),
    dict(id='LT-09', src=None, level='intermediate', kind='Application', pre=['laplace/applications', 'laplace/worked-examples'],
         title='Step response and overshoot',
         body=r"<p>A system obeys \(y''+2y'+5y=5u(t)\) with \(y(0)=y'(0)=0\) (\(t\) in seconds). Find \(y(t)\), its final value, the time of the first peak and the percentage overshoot.</p>",
         hint=r"\(Y=\frac{5}{s(s^2+2s+5)}\). Use \(\frac1s\) plus a term with denominator \((s+1)^2+4\), then differentiate \(y\) to locate the peak.",
         sol=r"""<p>Transform: \((s^2+2s+5)Y=\frac5s\), so \(Y=\dfrac{5}{s(s^2+2s+5)}\). Partial fractions:
\[Y=\frac1s-\frac{s+2}{s^2+2s+5}=\frac1s-\frac{s+1}{(s+1)^2+4}-\frac12\cdot\frac{2}{(s+1)^2+4}.\]
Therefore \(y(t)=1-e^{-t}\cos2t-\tfrac12e^{-t}\sin2t\) for \(t\ge0\).</p>
<p><strong>Checks.</strong> \(y(0)=1-1=0\) ✓. Differentiating, \(y'(t)=\tfrac52e^{-t}\sin2t\), so \(y'(0)=0\) ✓, and substituting into the ODE gives 5 ✓.</p>
<p><strong>Final value.</strong> The poles of \(sY\) are \(-1\pm2i\) (left half-plane), so the final value theorem applies: \(y(\infty)=\lim_{s\to0}sY=1\).</p>
<p><strong>Peak.</strong> \(y'=0\) first at \(2t=\pi\), i.e. \(t_p=\pi/2\approx1.571\) s, where \(y(t_p)=1+e^{-\pi/2}\approx1.208\). Overshoot \(\approx20.8\%\). (This matches the standard formula \(e^{-\zeta\pi/\sqrt{1-\zeta^2}}\) with \(\omega_n=\sqrt5\), \(\zeta=1/\sqrt5\): \(e^{-\pi/2}\approx0.208\).)</p>"""),
    dict(id='LT-10', src='lx-8', level='advanced', kind='Proof', pre=['laplace/properties-and-proofs'],
         hint=r"Split \(\int_0^\infty\) into periods \([kP,(k+1)P)\), substitute \(t=\tau+kP\) and sum a geometric series in \(e^{-Ps}\)."),
    dict(id='LT-11', src='lx-9', level='advanced', kind='Computational / modelling', pre=['laplace/applications'],
         hint=r"Transform both equations, eliminate \(Y\) to get \(X=\frac{1}{s(s^2+1)}\)."),
    dict(id='LT-12', src=None, level='advanced', kind='Proof', pre=['laplace/definition-and-convergence'],
         title='What cannot be a Laplace transform',
         body=r"<p>Let \(f\) be piecewise continuous on \([0,\infty)\) with \(\lvert f(t)\rvert\le Me^{at}\). (a) Prove that \(\lvert F(s)\rvert\le\dfrac{M}{\sigma-a}\) for real \(\sigma=\operatorname{Re}s>a\), and hence \(F(s)\to0\) as \(\operatorname{Re}s\to\infty\). (b) Conclude that \(1\), \(s\) and \(\frac{s}{s+1}\) are not Laplace transforms of such functions. (c) How is \(\Lap[\delta]=1\) consistent with this?</p>",
         hint=r"Bound the integrand: \(\lvert f(t)e^{-st}\rvert\le Me^{-(\sigma-a)t}\).",
         sol=r"""<p><strong>(a)</strong> For \(\sigma>a\), \(\lvert f(t)e^{-st}\rvert\le Me^{at}e^{-\sigma t}\), which is integrable on \([0,\infty)\). Hence
\[\lvert F(s)\rvert\le\int_0^\infty Me^{-(\sigma-a)t}dt=\frac{M}{\sigma-a}\xrightarrow[\sigma\to\infty]{}0.\]</p>
<p><strong>(b)</strong> \(1\) and \(\frac{s}{s+1}\) tend to \(1\), and \(s\) is unbounded, as \(\sigma\to\infty\) along the real axis. None tends to \(0\), so none is the transform of a piecewise continuous function of exponential order. (Note \(\frac{s}{s+1}=1-\frac1{s+1}\): the obstruction is exactly the constant part.)</p>
<p><strong>(c)</strong> \(\delta\) is not a function, so the hypothesis fails. In the \(0^-\) convention, \(\Lap[\delta]=1\), \(\Lap[\delta']=s\) and \(\Lap\big[\delta-e^{-t}u(t)\big]=\frac{s}{s+1}\): transforms that do not decay signal impulses (or derivatives of impulses) at the origin. This is a useful sanity check when inverting: if the degree of the numerator is ≥ the degree of the denominator, divide first and expect distributional terms.</p>"""),
]

ZT = [
    dict(id='ZT-01', src='zx-1', level='intro', kind='Computational', pre=['z-transform/definition-and-roc'],
         hint=r"Each part reduces to a finite sum or a geometric series. Write down the condition for the geometric series to converge — that is the ROC."),
    dict(id='ZT-02', src='zx-5', level='intro', kind='Computational', pre=['z-transform/properties-and-proofs'],
         hint=r"Multiply the transforms and expand \(\frac{X(z)}{z}\) in partial fractions. Check against the finite geometric sum \(\sum_{k=0}^na^kb^{n-k}\)."),
    dict(id='ZT-03', src='zx-7', level='intro', kind='Computational', pre=['z-transform/properties-and-proofs'],
         hint=r"\(x[0]=\lim_{z\to\infty}X(z)\). For \(x[\infty]\) check where the poles of \((z-1)X(z)\) are before taking \(z\to1\)."),
    dict(id='ZT-04', src=None, level='intro', kind='Computational', pre=['z-transform/worked-examples'],
         title='A three-point moving average',
         body=r"<p>The filter \(y[n]=\tfrac13\big(x[n]+x[n-1]+x[n-2]\big)\) is applied to a signal. Find \(H(z)\) and its ROC, its zeros, and \(\lvert H(e^{i\Omega})\rvert\). Which input frequency \(\Omega\in[0,\pi]\) is removed completely?</p>",
         hint=r"\(H(z)=\frac13(1+z^{-1}+z^{-2})\). Factor out \(e^{-i\Omega}\) to make \(H(e^{i\Omega})\) a real function times a phase.",
         sol=r"""<p>\(h[n]=\tfrac13\) for \(n=0,1,2\), so \(H(z)=\tfrac13(1+z^{-1}+z^{-2})=\dfrac{z^2+z+1}{3z^2}\), ROC \(z\ne0\) (FIR, causal). Zeros: \(z^2+z+1=0\iff z=e^{\pm2\pi i/3}\), on the unit circle; a double pole at \(0\).</p>
<p>On the unit circle,
\[H(e^{i\Omega})=\tfrac13e^{-i\Omega}\big(e^{i\Omega}+1+e^{-i\Omega}\big)=\tfrac13e^{-i\Omega}(1+2\cos\Omega),\qquad \lvert H(e^{i\Omega})\rvert=\frac{\lvert1+2\cos\Omega\rvert}{3}.\]</p>
<p>The response vanishes at \(\Omega=2\pi/3\) rad/sample (a period of exactly 3 samples): averaging three consecutive samples of such a tone always gives zero. The phase factor \(e^{-i\Omega}\) is a delay of one sample (linear phase). <strong>Check:</strong> \(\lvert H(1)\rvert=1\) (DC passes unchanged) ✓ and \(\lvert H(-1)\rvert=\frac13\) ✓ (direct: \(\frac13(1-1+1)\)).</p>"""),
    dict(id='ZT-05', src='zx-2', level='intermediate', kind='Conceptual / computational', pre=['z-transform/definition-and-roc', 'z-transform/inverse-transform'],
         hint=r"The ROCs are annuli bounded by the pole radii \(0.5\) and \(1.5\). Summable \(\iff\) the unit circle lies in the ROC."),
    dict(id='ZT-06', src='zx-3', level='intermediate', kind='Computational', pre=['z-transform/inverse-transform'],
         hint=r"Cross-multiply: \(X(z)(1-z^{-1}+\tfrac12z^{-2})=1+2z^{-1}\) gives a recursion for the coefficients. The poles are \(\tfrac1{\sqrt2}e^{\pm i\pi/4}\)."),
    dict(id='ZT-07', src='zx-4', level='intermediate', kind='Computational', pre=['z-transform/properties-and-proofs', 'z-transform/worked-examples'],
         hint=r"Use the unilateral rules \(y[n-1]\leftrightarrow z^{-1}Y+y[-1]\) and \(y[n-2]\leftrightarrow z^{-2}Y+z^{-1}y[-1]+y[-2]\)."),
    dict(id='ZT-08', src='zx-6', level='intermediate', kind='Design', pre=['z-transform/applications'],
         hint=r"Solve \(z^2-2r\cos\theta\,z+r^2=0\). For a causal system, stability means every pole has modulus less than 1."),
    dict(id='ZT-09', src=None, level='intermediate', kind='Computational', pre=['z-transform/properties-and-proofs', 'z-transform/inverse-transform'],
         title='Fibonacci numbers',
         body=r"<p>The Fibonacci numbers satisfy \(F[n+2]=F[n+1]+F[n]\) for \(n\ge0\), with \(F[0]=0\), \(F[1]=1\). Use the unilateral Z-transform to find \(X(z)=\sum_{n\ge0}F[n]z^{-n}\), its ROC, and Binet's formula for \(F[n]\).</p>",
         hint=r"Advance rules: \(x[n+1]\leftrightarrow zX-zx[0]\), \(x[n+2]\leftrightarrow z^2X-z^2x[0]-zx[1]\). The poles are \(\varphi=\frac{1+\sqrt5}2\) and \(\psi=\frac{1-\sqrt5}2\).",
         sol=r"""<p>Transform: \(z^2X-z^2\cdot0-z\cdot1=\big(zX-z\cdot0\big)+X\), so \((z^2-z-1)X=z\) and
\[X(z)=\frac{z}{z^2-z-1}=\frac{z}{(z-\varphi)(z-\psi)},\qquad \varphi=\tfrac{1+\sqrt5}{2},\ \psi=\tfrac{1-\sqrt5}{2}.\]
The sequence is causal, so the ROC is outside the largest pole: \(\lvert z\rvert>\varphi\approx1.618\).</p>
<p>Partial fractions of \(X/z\): \(\frac{1}{(z-\varphi)(z-\psi)}=\frac{1}{\varphi-\psi}\Big(\frac1{z-\varphi}-\frac1{z-\psi}\Big)\), with \(\varphi-\psi=\sqrt5\). Hence \(X=\frac1{\sqrt5}\Big(\frac{z}{z-\varphi}-\frac{z}{z-\psi}\Big)\) and
\[F[n]=\frac{\varphi^n-\psi^n}{\sqrt5},\quad n\ge0.\]</p>
<p><strong>Check.</strong> \(n=0\): \(0\) ✓; \(n=1\): \(\frac{\sqrt5}{\sqrt5}=1\) ✓; \(n=2\): \(\frac{\varphi^2-\psi^2}{\sqrt5}=\frac{(\varphi-\psi)(\varphi+\psi)}{\sqrt5}=1\) ✓; \(n=10\) gives \(55\) ✓. Since \(\varphi>1\), the sequence is not summable — consistent with the unit circle lying outside the ROC.</p>"""),
    dict(id='ZT-10', src='zx-8', level='advanced', kind='Computational / proof', pre=['z-transform/properties-and-proofs'],
         hint=r"Use \(n\,x[n]\leftrightarrow-z\frac{d}{dz}X(z)\) twice on \(u[n]\), then multiply by \(\frac{z}{z-1}\) (accumulation)."),
    dict(id='ZT-11', src='zx-9', level='advanced', kind='Conceptual / computational', pre=['z-transform/advanced-topics'],
         hint=r"A stable system's ROC contains the unit circle. Here that forces \(\lvert z\rvert<2\), a left-sided impulse response."),
    dict(id='ZT-12', src=None, level='advanced', kind='Proof', pre=['z-transform/inverse-transform', 'foundations/complex-analysis'],
         title='A transform that is not rational',
         body=r"<p>Let \(x[n]=\dfrac{1}{n!}\) for \(n\ge0\) and \(x[n]=0\) for \(n<0\). (a) Find \(X(z)\) and its ROC. (b) Recover \(x[n]\) from the contour formula \(x[n]=\frac{1}{2\pi i}\oint_{\lvert z\rvert=R}X(z)z^{n-1}dz\) by computing a residue. (c) Why can partial fractions not be used here?</p>",
         hint=r"Recognise the exponential series in \(1/z\). For (b), multiply the Laurent series of \(X(z)\) by \(z^{n-1}\) and read off the coefficient of \(z^{-1}\).",
         sol=r"""<p><strong>(a)</strong> \(X(z)=\sum_{n\ge0}\frac{(1/z)^n}{n!}=e^{1/z}\). The exponential series converges for every value of \(1/z\), so the ROC is \(\lvert z\rvert>0\) (the whole plane except \(0\)), consistent with a right-sided sequence whose 'pole radius' is \(0\).</p>
<p><strong>(b)</strong> For any \(R>0\) the circle lies in the ROC. On \(\lvert z\rvert>0\), \(X(z)z^{n-1}=\sum_{k\ge0}\frac{z^{n-1-k}}{k!}\), a Laurent series converging uniformly on the circle, so term-by-term integration is justified. Only the term with \(n-1-k=-1\), i.e. \(k=n\), survives (\(\oint z^m dz=0\) for \(m\ne-1\), \(=2\pi i\) for \(m=-1\)). So for \(n\ge0\), \(x[n]=\operatorname{Res}_{z=0}e^{1/z}z^{n-1}=\frac1{n!}\) ✓. For \(n<0\), \(n-1-k\le-2\) for all \(k\ge0\), so every term integrates to zero and \(x[n]=0\) ✓.</p>
<p><strong>(c)</strong> \(e^{1/z}\) has an <em>essential</em> singularity at \(0\), not a pole, and is not a rational function; there are no finitely many poles to expand around. The contour (Laurent-coefficient) formula is the general method; partial fractions are a shortcut that works only for rational transforms.</p>"""),
]

MIXED = [
    dict(id='MIX-01', src='mx-1', level='intermediate', kind='Application', pre=['laplace/properties-and-proofs', 'foundations/linear-systems'],
         hint=r"An impulse at \(t=\pi\) transforms to \(e^{-\pi s}\). After solving, look at the velocity just before and just after \(t=\pi\)."),
    dict(id='MIX-02', src='mx-2', level='intro', kind='Application of a theorem', pre=['fourier/properties-and-proofs'],
         hint=r"Which function has Fourier transform \(\frac{2}{1+\omega^2}\)? Then apply Plancherel."),
    dict(id='MIX-03', src='mx-3', level='intro', kind='Conceptual', pre=['connections/comparison'],
         hint=r"Compute the Laplace transform with its ROC first, then ask whether the imaginary axis lies in the ROC."),
    dict(id='MIX-04', src='mx-4', level='intermediate', kind='Computational', pre=['z-transform/properties-and-proofs', 'fourier/dft-and-fft'],
         hint=r"Multiply the polynomials in \(z^{-1}\). For the DFT check, a length of \(2+3-1=4\) is enough to avoid wrap-around."),
    dict(id='MIX-05', src='mx-5', level='intermediate', kind='Application', pre=['connections/continuous-and-discrete'],
         hint=r"Samples: \(h[n]=\frac1\tau q^n\) with \(q=e^{-T/\tau}\). Expand \(\frac{x}{1-e^{-x}}\) for small \(x=T/\tau\)."),
    dict(id='MIX-06', src='mx-6', level='intermediate', kind='Proof / computational', pre=['z-transform/applications', 'laplace/applications'],
         hint=r"Clear the compound fraction. For stability compare \(\lvert2-T\rvert\) and \(2+T\) when \(T>0\)."),
    dict(id='MIX-07', src='mx-7', level='intro', kind='Computational', pre=['z-transform/properties-and-proofs'],
         hint=r"Advance rule: \(a[n+1]\leftrightarrow zA(z)-za[0]\). The constant input \(1\) transforms to \(\frac{z}{z-1}\)."),
    dict(id='MIX-08', src='mx-8', level='advanced', kind='Modelling / PDE', pre=['fourier/fourier-series', 'fourier/applications'],
         hint=r"Periodic in \(x\) ⇒ expand in a Fourier series in \(x\). Use \(\cos^2\theta=\frac{1+\cos2\theta}{2}\)."),
    dict(id='MIX-09', src=None, level='intro', kind='Conceptual / computational', pre=['connections/choosing-a-transform'],
         title='Which transform?',
         body=r"<p>For each task, name the most natural transform and justify the choice in one sentence: (a) the spectrum of a 2-second audio recording sampled at 44.1 kHz; (b) the current in an RLC circuit switched on at \(t=0\) with a charged capacitor; (c) the balance \(b[n]\) of a savings account with monthly rate \(r>0\), monthly deposit \(d\), \(b[n+1]=(1+r)b[n]+d\), \(b[0]=0\); (d) the temperature in an infinitely long rod. Then solve (c).</p>",
         hint=r"Ask: continuous or discrete? Finite data block or infinite signal? Initial conditions? For (c) the unilateral advance rule gives \(B(z)=\frac{dz}{(z-1)(z-1-r)}\).",
         sol=r"""<ul><li><strong>(a) DFT/FFT</strong>: a finite block of \(88\,200\) samples; the FFT computes its DFT, which samples the DTFT of the windowed data (bins spaced \(0.5\) Hz).</li>
<li><strong>(b) Laplace</strong>: a linear ODE on \(t\ge0\) with nonzero initial conditions; the derivative rule absorbs \(q(0)\), \(i(0)\).</li>
<li><strong>(c) Unilateral Z-transform</strong>: a first-order recurrence with an initial value.</li>
<li><strong>(d) Fourier transform in \(x\)</strong>: the spatial domain is all of \(\R\) (for a ring you would use a Fourier series, as in MIX-08).</li></ul>
<p><strong>Solving (c).</strong> \(zB-z\,b[0]=(1+r)B+\frac{dz}{z-1}\), so \(B=\frac{dz}{(z-1)(z-1-r)}\). Then \(\frac Bz=\frac dr\Big(\frac1{z-1-r}-\frac1{z-1}\Big)\), giving
\[b[n]=\frac dr\big((1+r)^n-1\big),\qquad n\ge0.\]
<strong>Check:</strong> \(b[1]=d\), \(b[2]=d(2+r)=(1+r)d+d\) ✓.</p>"""),
    dict(id='MIX-10', src=None, level='intro', kind='Computational', pre=['fourier/dft-and-fft', 'foundations/linear-systems'],
         title='Circular versus linear convolution',
         body=r"<p>Let \(x=(1,2,3)\) and \(h=(1,1,0)\), indexed from \(n=0\). (a) Compute the linear convolution \(x*h\). (b) Compute the 3-point circular convolution \(x\circledast h\) (the result of multiplying 3-point DFTs and inverting). (c) What is the smallest DFT length that reproduces the linear convolution, and why?</p>",
         hint=r"Circular convolution of length \(N\) folds the linear result: index \(n\) and \(n+N\) add together.",
         sol=r"""<p><strong>(a)</strong> \((1+2z^{-1}+3z^{-2})(1+z^{-1})=1+3z^{-1}+5z^{-2}+3z^{-3}\), so \(x*h=(1,3,5,3)\) (length \(3+2-1=4\)).</p>
<p><strong>(b)</strong> With \(N=3\), sample 3 wraps onto sample 0: \(x\circledast h=(1+3,\,3,\,5)=(4,3,5)\). Direct check: \(y[0]=x[0]h[0]+x[1]h[2]+x[2]h[1]=1+0+3=4\) ✓.</p>
<p><strong>(c)</strong> \(N\ge4\): pad both sequences with zeros to length \(4\). Then the linear result fits in one period and nothing wraps. In general one needs \(N\ge L+M-1\) for lengths \(L\) and \(M\).</p>"""),
    dict(id='MIX-11', src=None, level='advanced', kind='Application', pre=['connections/comparison', 'z-transform/applications', 'laplace/advanced-topics'],
         title='An echo in three languages',
         body=r"<p>An echo system is \(y(t)=x(t)+\alpha\,x(t-\tau)\) with \(0<\alpha<1\), \(\tau>0\). (a) Find its frequency response and \(\lvert H(\omega)\rvert^2\). (b) Find its transfer function \(H(s)\) and all its zeros. (c) A digital version with \(\tau=DT\) (\(D\) a positive integer) is \(y[n]=x[n]+\alpha x[n-D]\). Find \(H(z)\), its poles and zeros, and check that the \(s\)-zeros map to the \(z\)-zeros under \(z=e^{sT}\).</p>",
         hint=r"The delay rule gives a factor \(e^{-i\omega\tau}\), \(e^{-s\tau}\), \(z^{-D}\) respectively. For the zeros solve \(e^{-s\tau}=-1/\alpha\) using \(-1=e^{i(2k+1)\pi}\).",
         sol=r"""<p><strong>(a)</strong> Fourier: \(H(\omega)=1+\alpha e^{-i\omega\tau}\), so \(\lvert H(\omega)\rvert^2=1+\alpha^2+2\alpha\cos\omega\tau\): a comb, oscillating between \((1-\alpha)^2\) at \(\omega=(2k+1)\pi/\tau\) and \((1+\alpha)^2\) at \(\omega=2k\pi/\tau\).</p>
<p><strong>(b)</strong> Laplace: \(H(s)=1+\alpha e^{-s\tau}\), an entire function (ROC: all of \(\C\)), not rational. Zeros: \(e^{-s\tau}=-\frac1\alpha=\frac1\alpha e^{i(2k+1)\pi}\), so
\[s_k=\frac{\ln\alpha-i(2k+1)\pi}{\tau},\quad k\in\Z.\]
Infinitely many zeros, all on the vertical line \(\operatorname{Re}s=\frac{\ln\alpha}{\tau}<0\). A rational-function intuition ("finitely many poles and zeros") does not apply.</p>
<p><strong>(c)</strong> \(H(z)=1+\alpha z^{-D}=\frac{z^D+\alpha}{z^D}\): a pole of order \(D\) at \(z=0\) (FIR, always stable) and \(D\) zeros on the circle \(\lvert z\rvert=\alpha^{1/D}\) at angles \(\frac{(2k+1)\pi}{D}\).<br>
<strong>Mapping check:</strong> \(e^{s_kT}=\exp\big(\tfrac{T}{\tau}(\ln\alpha-i(2k+1)\pi)\big)=\alpha^{1/D}e^{-i(2k+1)\pi/D}\), which satisfies \(z^D=\alpha e^{-i(2k+1)\pi}=-\alpha\) ✓. The infinitely many \(s_k\) land on only \(D\) distinct \(z\)-zeros, because \(z=e^{sT}\) identifies points differing by \(2\pi i/T\) (here \(k\) and \(k+D\)). This works because the digital echo is an <em>exact</em> sampled version of a pure delay; in general zeros do not map this way.</p>"""),
    dict(id='MIX-12', src=None, level='advanced', kind='Proof', pre=['connections/continuous-and-discrete', 'z-transform/advanced-topics'],
         title='Impulse-train sampling and z = e^{sT}',
         body=r"<p>Let \(x(t)=e^{-at}u(t)\) (\(a>0\)), samples \(x[n]=x(nT)\), and the impulse-train signal \(x_s(t)=\sum_{n\ge0}x[n]\,\delta(t-nT)\). Using the \(0^-\) convention: (a) show \(\Lap x_s(s)=X(e^{sT})\) where \(X\) is the Z-transform of \(x[n]\), and find both ROCs; (b) show that \(\Lap x_s\) is periodic in \(\operatorname{Im}s\) with period \(2\pi/T\) whereas \(\Lap x(s)=\frac1{s+a}\) is not; (c) show \(T\,\Lap x_s(s)\to\Lap x(s)\) as \(T\to0\) for fixed \(s\) with \(\operatorname{Re}s>-a\).</p>",
         hint=r"Transform term by term: \(\Lap[\delta(t-nT)]=e^{-snT}\); justify the interchange by absolute convergence. For (c), use \(\frac{T}{1-e^{-(s+a)T}}\to\frac{1}{s+a}\).",
         sol=r"""<p><strong>(a)</strong> \(\Lap[\delta(t-nT)]=e^{-snT}\) (\(nT\ge0\), included by the \(0^-\) convention). For \(\operatorname{Re}s>-a\), \(\sum_n\lvert x[n]e^{-snT}\rvert=\sum_ne^{-(a+\operatorname{Re}s)nT}<\infty\), which justifies transforming the sum term by term:
\[\Lap x_s(s)=\sum_{n\ge0}e^{-anT}e^{-snT}=\frac{1}{1-e^{-(s+a)T}}.\]
The Z-transform is \(X(z)=\sum_n(e^{-aT})^nz^{-n}=\frac{z}{z-e^{-aT}}=\frac1{1-e^{-aT}z^{-1}}\), ROC \(\lvert z\rvert>e^{-aT}\). Substituting \(z=e^{sT}\) gives the expression above, and \(\lvert e^{sT}\rvert>e^{-aT}\iff\operatorname{Re}s>-a\): the ROCs correspond.</p>
<p><strong>(b)</strong> Replacing \(s\) by \(s+2\pi i/T\) multiplies \(e^{-sT}\) by \(e^{-2\pi i}=1\), so \(\Lap x_s\) is unchanged; it has poles at \(s=-a+2\pi ik/T\) for every \(k\in\Z\). \(\frac1{s+a}\) has a single pole. So \(X(e^{sT})\) is <em>not</em> the Laplace transform of \(x(t)\) — sampling has made the transform periodic (the \(s\)-domain face of aliasing).</p>
<p><strong>(c)</strong> With \(w=(s+a)T\to0\), \(\frac{T}{1-e^{-w}}=\frac{T}{w-w^2/2+O(w^3)}=\frac{1}{s+a}\cdot\frac{1}{1-w/2+O(w^2)}\to\frac{1}{s+a}\). In fact \(T\Lap x_s=\frac1{s+a}+\frac T2+O(T^2)\): the \(T/2\) is the extra half-weight of the sample at the jump \(t=0\), the same effect seen in MIX-05.</p>"""),
]

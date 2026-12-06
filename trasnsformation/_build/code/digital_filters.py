# FIR moving average and first-order IIR low-pass: impulse response, frequency response, filtering.
# Setup: pip install numpy scipy matplotlib
import numpy as np
from scipy import signal
import matplotlib.pyplot as plt

M, a = 4, 0.8
b_fir, a_fir = np.ones(M) / M, [1.0]            # y[n] = (x[n] + ... + x[n-M+1]) / M
b_iir, a_iir = [1 - a], [1.0, -a]               # y[n] = a y[n-1] + (1 - a) x[n]

# Impulse responses (lfilter runs the difference equation with zero initial conditions)
imp = np.zeros(12); imp[0] = 1
print("FIR h[n]:", np.round(signal.lfilter(b_fir, a_fir, imp), 4))
print("IIR h[n]:", np.round(signal.lfilter(b_iir, a_iir, imp)[:6], 4), "... = (1-a) a^n")

# Poles/zeros and stability (causal: stable iff all poles inside the unit circle)
z, p, k = signal.tf2zpk(b_iir, a_iir)
print("IIR pole(s):", p, "-> stable:", np.all(np.abs(p) < 1))
print("FIR zeros:", np.round(np.roots(b_fir), 4))

# Frequency responses H(e^{i Omega}) on 0 <= Omega <= pi
w, H_fir = signal.freqz(b_fir, a_fir, worN=512)
_, H_iir = signal.freqz(b_iir, a_iir, worN=512)
print(f"|H_fir| at Omega = pi/2: {abs(H_fir[256]):.4f} (exact 0 for M = 4)")
print(f"|H_iir| at Omega = pi:   {abs(H_iir[-1]):.4f} (exact (1-a)/(1+a) = {(1 - a) / (1 + a):.4f})")

# Filter a noisy step
rng = np.random.default_rng(0)
x = (np.arange(200) >= 20).astype(float) + 0.3 * rng.standard_normal(200)
plt.plot(x, ".", color="0.6", label="noisy input")
plt.plot(signal.lfilter(b_fir, a_fir, x), label=f"FIR moving average, M = {M}")
plt.plot(signal.lfilter(b_iir, a_iir, x), label=f"IIR low-pass, a = {a}")
plt.legend(); plt.xlabel("n"); plt.show()

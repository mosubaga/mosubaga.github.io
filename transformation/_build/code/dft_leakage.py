# FFT of a sampled two-tone signal: frequency bins, leakage and a Hann window.
# Setup: pip install numpy matplotlib
import numpy as np
import matplotlib.pyplot as plt

fs = 1000.0                 # sampling rate (Hz)
N = 256                     # number of samples (window length 0.256 s)
n = np.arange(N)
t = n / fs
x = np.sin(2 * np.pi * 125.0 * t) + 0.5 * np.sin(2 * np.pi * 300.0 * t)  # 125 Hz falls on a bin, 300 Hz does not

X_rect = np.fft.rfft(x)                         # X[k] = sum_n x[n] e^{-2 pi i k n / N}, k = 0..N/2
X_hann = np.fft.rfft(x * np.hanning(N))
f = np.fft.rfftfreq(N, d=1 / fs)                # bin frequencies k*fs/N (Hz)

print(f"bin spacing fs/N = {fs / N:.4f} Hz")
for target in (125.0, 300.0):
    k = int(round(target * N / fs))
    print(f"{target:6.1f} Hz -> nearest bin k = {k} at {f[k]:.3f} Hz, |X_rect[k]| = {abs(X_rect[k]):.1f}")

# Amplitude estimate for an on-bin sinusoid of amplitude A: |X[k]| = A*N/2
print(f"estimated amplitude at 125 Hz: {2 * abs(X_rect[32]) / N:.3f} (true 1.0)")

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.plot(f, 20 * np.log10(np.abs(X_rect) + 1e-12), label="rectangular window")
ax.plot(f, 20 * np.log10(np.abs(X_hann) + 1e-12), "--", label="Hann window")
ax.set_xlabel("frequency (Hz)"); ax.set_ylabel("|X[k]| (dB)"); ax.set_ylim(-60, 60)
ax.legend(); ax.set_title("Leakage around the off-bin 300 Hz tone")
fig.tight_layout(); plt.show()

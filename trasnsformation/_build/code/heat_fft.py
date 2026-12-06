# Heat equation u_t = kappa u_xx on (approximately) the real line, solved spectrally with the FFT,
# compared with the exact Gaussian solution u = (sigma/s) exp(-x^2/(2 s^2)), s^2 = sigma^2 + 2 kappa t.
# Setup: pip install numpy matplotlib
import numpy as np
import matplotlib.pyplot as plt

kappa, sigma = 0.5, 0.5          # m^2/s, m
L, N = 40.0, 1024                # domain [-L/2, L/2) (wide enough that the periodic wrap-around is negligible)
x = (np.arange(N) - N // 2) * (L / N)
omega = 2 * np.pi * np.fft.fftfreq(N, d=L / N)   # angular wavenumbers (rad/m)

u0 = np.exp(-x**2 / (2 * sigma**2))
for t in (0.5, 1.0, 3.0):
    u_num = np.real(np.fft.ifft(np.fft.fft(u0) * np.exp(-kappa * omega**2 * t)))
    s = np.sqrt(sigma**2 + 2 * kappa * t)
    u_exact = sigma / s * np.exp(-x**2 / (2 * s**2))
    print(f"t = {t:3.1f} s: max |numerical - exact| = {np.max(np.abs(u_num - u_exact)):.2e}")
    plt.plot(x, u_num, label=f"t = {t} s")

plt.plot(x, u0, "k--", label="t = 0")
plt.xlim(-6, 6); plt.xlabel("x (m)"); plt.ylabel("u"); plt.legend(); plt.show()

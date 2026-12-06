# Numerical check of the Gaussian pair  exp(-t^2/2)  <->  sqrt(2 pi) exp(-omega^2/2)
# using the site convention F(omega) = int f(t) e^{-i omega t} dt.
# Setup: pip install numpy scipy
import numpy as np
from scipy.integrate import quad

f = lambda t: np.exp(-t**2 / 2)
for w in (0.0, 0.5, 1.0, 2.0, 3.0):
    re, _ = quad(lambda t: f(t) * np.cos(w * t), -np.inf, np.inf)
    im, _ = quad(lambda t: -f(t) * np.sin(w * t), -np.inf, np.inf)
    exact = np.sqrt(2 * np.pi) * np.exp(-w**2 / 2)
    print(f"omega = {w:3.1f}: numeric = {re:+.10f} {im:+.1e}i, exact = {exact:.10f}")
